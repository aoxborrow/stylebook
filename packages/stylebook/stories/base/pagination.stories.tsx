import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

const LINK_SIZES = ['icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const;

// the pages of a long list, 25 rows a page
const href = (page: number) => `?page=${page}`;

/** Links to the pages of a long list, with previous and next. */
const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={href(1)} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={href(1)}>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={href(2)} isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={href(3)}>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={href(58)}>58</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href={href(3)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FewPages: Story = {
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={href(2)} />
        </PaginationItem>
        {[1, 2, 3].map(page => (
          <PaginationItem key={page}>
            <PaginationLink href={href(page)} isActive={page === 3}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href={href(3)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

// a page in the middle of a long list, with a gap on each side
export const MiddlePage: Story = {
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={href(28)} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={href(1)}>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        {[28, 29, 30].map(page => (
          <PaginationItem key={page}>
            <PaginationLink href={href(page)} isActive={page === 29}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={href(58)}>58</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href={href(30)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

export const PreviousAndNextOnly: Story = {
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={href(1)} />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href={href(3)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

// the text prop renames the previous and next links
export const CustomText: Story = {
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={href(1)} text="Newer" />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href={href(3)} text="Older" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

// the first page: the stock link has no disabled prop, so the step back is marked by hand
export const FirstPage: Story = {
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            aria-disabled="true"
            tabIndex={-1}
            className="pointer-events-none opacity-50"
          />
        </PaginationItem>
        {[1, 2, 3].map(page => (
          <PaginationItem key={page}>
            <PaginationLink href={href(page)} isActive={page === 1}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href={href(2)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

// every link is marked current here so its box shows its size
export const LinkSizes: Story = {
  render: args => (
    <Pagination {...args}>
      <PaginationContent>
        {LINK_SIZES.map((size, index) => (
          <PaginationItem key={size}>
            <PaginationLink href={href(index + 1)} size={size} isActive>
              {index + 1}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  ),
};
