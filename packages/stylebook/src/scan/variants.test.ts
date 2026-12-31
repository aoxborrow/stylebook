import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveConfig } from './config.ts';
import { scanComponents } from './stories.ts';
import {
  declaredComponents,
  entries,
  exportedNames,
  needsParent,
  readCva,
  readTags,
  readUnionProps,
  readVariantSets,
} from './variants.ts';

// as shadcn's CLI writes a component
const BUTTON = `import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        // the quiet one
        outline:
          "border-border bg-background hover:bg-muted",
        link: "underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 gap-1.5 px-2.5",
        sm: "h-8 rounded-[min(var(--radius-md),10px)] px-2.5",
        icon: "size-9",
        "icon-sm": "size-8",
      },
    },
    compoundVariants: [{ variant: "link", size: "sm", class: "px-0" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: Props & VariantProps<typeof buttonVariants>) {
  return (
    <button className={cn(buttonVariants({ variant, size, className }))} {...props} />
  )
}

function ButtonLabel({ children }: { children: React.ReactNode }) {
  return <span>{children}</span>
}

export { Button, ButtonLabel, buttonVariants }
`;

describe('entries', () => {
  test('reads the properties of an object, whatever their values hold', () => {
    expect(
      entries(`
        plain: 'a, b',
        "quoted-key": \`x { y } z\`, // a note, with a comma
        nested: { inner: [1, 2], other: fn(a, b) },
        ...spread,
        last: true
      `)
    ).toEqual([
      { key: 'plain', value: "'a, b'" },
      { key: 'quoted-key', value: '`x { y } z`' },
      { key: 'nested', value: '{ inner: [1, 2], other: fn(a, b) }' },
      { key: 'last', value: 'true' },
    ]);
  });
});

describe('readCva', () => {
  test('reads each dimension, its values in order and its default', () => {
    expect(readCva(BUTTON)).toEqual([
      {
        name: 'buttonVariants',
        line: 3,
        dimensions: [
          { prop: 'variant', values: ['default', 'outline', 'link'], default: 'default' },
          { prop: 'size', values: ['default', 'sm', 'icon', 'icon-sm'], default: 'default' },
        ],
      },
    ]);
  });

  test('a cva with no variants is left out, and a boolean one keeps its keys', () => {
    const source = `
      const triggerStyle = cva('inline-flex h-9')
      const toggle = cva(['base', 'more'], { variants: { pressed: { true: 'on', false: 'off' } } })
    `;
    expect(readCva(source)).toEqual([
      {
        name: 'toggle',
        line: 3,
        dimensions: [{ prop: 'pressed', values: ['true', 'false'], default: undefined }],
      },
    ]);
  });
});

describe('declaredComponents and exportedNames', () => {
  test('finds the components at the top of the file, whole', () => {
    const components = declaredComponents(BUTTON);
    expect(components.map(component => [component.name, component.line])).toEqual([
      ['Button', 29],
      ['ButtonLabel', 40],
    ]);
    // past the brace that closes its props, to the end of its body
    expect(components[0].text).toContain('buttonVariants({ variant, size, className })');
    expect(components[0].text).not.toContain('ButtonLabel');
  });

  test('reads a list of exports and the ones written on a declaration', () => {
    expect([...exportedNames(BUTTON)]).toEqual(['Button', 'ButtonLabel', 'buttonVariants']);
    expect([
      ...exportedNames(
        `export function Card() {}\nexport const Row = () => null\nexport { A as B }`
      ),
    ]).toEqual(['Card', 'Row', 'B']);
  });
});

describe('readVariantSets', () => {
  test('gives a cva to the exported component that calls it', () => {
    expect(readVariantSets(BUTTON, 'components/ui/button.tsx')).toEqual([
      {
        component: 'Button',
        name: 'buttonVariants',
        source: 'components/ui/button.tsx:3',
        dimensions: readCva(BUTTON)[0].dimensions,
        sample: undefined,
      },
    ]);
  });

  test('a cva no exported component calls has no set', () => {
    const source = BUTTON.replace(
      'export { Button, ButtonLabel, buttonVariants }',
      'export { ButtonLabel }'
    );
    expect(readVariantSets(source, 'button.tsx')).toEqual([]);
  });
});

describe('readUnionProps', () => {
  const CARD = `function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return <div data-size={size} className={className} {...props} />
}

function Sheet({
  side = 'right',
  type = 'button',
  ...props
}: Props & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  type?: 'button' | 'submit'
  label: string
}) {
  return <div {...props} />
}

function Plain({ title }: { title: string }) {
  return <p>{title}</p>
}

export { Card, Sheet, Plain }
`;
  const component = (name: string) => {
    const found = declaredComponents(CARD).find(declared => declared.name === name);
    if (!found) throw new Error(name);
    return found;
  };

  test('reads a prop typed as a choice of words, and the default its parameters give', () => {
    expect(readUnionProps(component('Card'))).toEqual({
      line: 5,
      dimensions: [{ prop: 'size', values: ['default', 'sm'], default: 'default' }],
    });
  });

  test('leaves out a choice that is not of how it looks, and a component with none', () => {
    expect(readUnionProps(component('Sheet'))).toEqual({
      line: 14,
      dimensions: [{ prop: 'side', values: ['top', 'right', 'bottom', 'left'], default: 'right' }],
    });
    expect(readUnionProps(component('Plain'))).toBeUndefined();
  });

  test('is a set of its own, with no cva to name', () => {
    expect(readVariantSets(CARD, 'components/ui/card.tsx')).toEqual([
      {
        component: 'Card',
        name: '',
        source: 'components/ui/card.tsx:5',
        dimensions: [{ prop: 'size', values: ['default', 'sm'], default: 'default' }],
        sample: undefined,
      },
      {
        component: 'Sheet',
        name: '',
        source: 'components/ui/card.tsx:14',
        dimensions: [
          { prop: 'side', values: ['top', 'right', 'bottom', 'left'], default: 'right' },
        ],
        sample: undefined,
      },
    ]);
  });

  test("a prop the component's cva already has stays the cva's", () => {
    const source = `const boxVariants = cva('box', { variants: { size: { sm: 'a', lg: 'b' } } });

export function Box({
  size,
  tone = 'plain',
}: { size?: 'sm' | 'lg'; tone?: 'plain' | 'loud' }) {
  return <div className={boxVariants({ size })} data-tone={tone} />;
}
`;
    expect(
      readVariantSets(source, 'Box.tsx').map(set => [
        set.name,
        set.dimensions.map(dimension => dimension.prop),
      ])
    ).toEqual([
      ['boxVariants', ['size']],
      ['', ['tone']],
    ]);
  });
});

describe('readTags', () => {
  test('reads the tags from a line comment or a block', () => {
    expect(readTags(`// @stylebook Labels/Status badge\n// @sample Fixed\n`)).toEqual({
      title: 'Labels/Status badge',
      sample: 'Fixed',
    });
    expect(readTags(`/**\n * A label.\n * @stylebook Labels\n */`)).toEqual({
      title: 'Labels',
      sample: undefined,
    });
    expect(readTags(`const text = 'write @stylebook Labels in a comment';`)).toEqual({
      title: undefined,
      sample: undefined,
    });
  });
});

describe('scanComponents', () => {
  const story = (title: string) =>
    `export default { title: '${title}' };\nexport const Default = {};\n`;

  test('lists a tagged component with no stories file, and reads variants beside stories', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'variants-'));
    const write = (file: string, source: string) => {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), source);
    };
    write('components/ui/button.tsx', BUTTON);
    write('components/ui/button.stories.tsx', story('Actions and forms/Button'));
    write(
      'components/StatusBadge.tsx',
      `// @stylebook Data display\n// @sample Fixed\n${BUTTON.replaceAll('Button', 'StatusBadge').replaceAll('button', 'statusBadge')}`
    );
    write(
      'components/Divider.tsx',
      `// @stylebook Layout/Rule\nexport function Divider() {\n  return <hr />\n}\n`
    );
    write(
      'components/Plain.tsx',
      BUTTON.replaceAll('Button', 'Plain').replaceAll('button', 'plain')
    );

    const components = scanComponents(resolveConfig(root));
    expect(
      components.map(component => [
        component.title,
        component.path,
        component.variants.map(set => [set.component, set.dimensions.length, set.sample]),
      ])
    ).toEqual([
      ['Actions and forms/Button', 'components/ui/button.stories.tsx', [['Button', 2, undefined]]],
      ['Data display/StatusBadge', undefined, [['StatusBadge', 2, 'Fixed']]],
      ['Layout/Rule', undefined, [['Divider', 0, undefined]]],
    ]);

    // the config turns the generated variants off, and the tagged components stay listed
    const off = scanComponents(resolveConfig(root, { variants: false }));
    expect(off.find(component => component.name === 'Button')?.variants).toEqual([]);
    expect(off).toHaveLength(3);
    fs.rmSync(root, { recursive: true });
  });
});

describe('needsParent', () => {
  const file = `import { Select as SelectPrimitive } from '@base-ui/react/select';
import { Tabs } from '@base-ui/react/tabs';
import * as Icons from '@/components/icons';

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}

function useIsMobile() {
  return React.useSyncExternalStore(subscribe, read);
}

export function SelectTrigger({ size = 'default' }: { size?: 'sm' | 'default' }) {
  return <SelectPrimitive.Trigger data-size={size} />;
}

export function Select({ size = 'default' }: { size?: 'sm' | 'default' }) {
  return (
    <SelectPrimitive.Root>
      <SelectPrimitive.Trigger data-size={size} />
    </SelectPrimitive.Root>
  );
}

export function TabsList({ variant = 'default' }: { variant?: 'default' | 'line' }) {
  return <Tabs.List data-variant={variant} />;
}

export function Sidebar({ side = 'left' }: { side?: 'left' | 'right' }) {
  const { open } = useSidebar();
  return <div data-side={side} data-open={open} />;
}

export function Badge({ tone = 'plain' }: { tone?: 'plain' | 'accent' }) {
  const mobile = useIsMobile();
  return (
    <span data-tone={tone} data-mobile={mobile}>
      <Icons.Check />
    </span>
  );
}
`;
  const component = (name: string) => {
    const found = declaredComponents(file).find(declared => declared.name === name);
    if (!found) throw new Error(`no ${name}`);
    return found;
  };

  test('a part of a primitive without its root needs a parent', () => {
    expect(needsParent(component('SelectTrigger'), file)).toBe(true);
    expect(needsParent(component('Select'), file)).toBe(false);
  });

  test('a primitive is known by its name, or by the package it is imported from', () => {
    expect(needsParent(component('TabsList'), file)).toBe(true);
  });

  test("a component that calls the file's own throwing hook needs a parent", () => {
    expect(needsParent(component('Sidebar'), file)).toBe(true);
  });

  test("a part of the project's own, and a hook that doesn't throw, need none", () => {
    expect(needsParent(component('Badge'), file)).toBe(false);
  });

  test('its variants are not generated, unless every one is asked for', () => {
    const names = (sets: { component: string }[]) => sets.map(set => set.component);
    expect(names(readVariantSets(file, 'components/ui.tsx'))).toEqual(['Select', 'Badge']);
    expect(names(readVariantSets(file, 'components/ui.tsx', true))).toEqual([
      'SelectTrigger',
      'Select',
      'TabsList',
      'Sidebar',
      'Badge',
    ]);
  });
});
