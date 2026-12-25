import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const FINDINGS = [
  { severity: 'Critical', title: 'File upload', url: 'https://example.com/upload', port: 443 },
  { severity: 'High', title: 'Backup file', url: 'https://example.com/old/backup.zip', port: 443 },
  { severity: 'Medium', title: 'Login limit', url: 'https://example.com/login', port: 443 },
  { severity: 'Low', title: 'Headers', url: 'http://example.com/', port: 80 },
  { severity: 'Info', title: 'Admin page', url: 'https://example.com:8443/admin/', port: 8443 },
];

const head = (
  <TableHeader>
    <TableRow>
      <TableHead>Severity</TableHead>
      <TableHead>Finding</TableHead>
      <TableHead>URL</TableHead>
      <TableHead className="text-right">Port</TableHead>
    </TableRow>
  </TableHeader>
);

const rows = (selected?: string) =>
  FINDINGS.map(finding => (
    <TableRow
      key={finding.severity}
      data-state={finding.severity === selected ? 'selected' : undefined}
    >
      <TableCell className="font-medium">{finding.severity}</TableCell>
      <TableCell>{finding.title}</TableCell>
      <TableCell className="font-mono text-xs">{finding.url}</TableCell>
      <TableCell className="text-right tabular-nums">{finding.port}</TableCell>
    </TableRow>
  ));

const meta = {
  title: 'Data display/Table',
  component: Table,
  parameters: { layout: 'padded' },
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>{rows()}</TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCaption: Story = {
  render: args => (
    <Table {...args}>
      <TableCaption>
        The findings for example.com, as reported by the scan on 14 December
      </TableCaption>
      {head}
      <TableBody>{rows()}</TableBody>
    </Table>
  ),
};

export const WithFooter: Story = {
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>{rows()}</TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Findings</TableCell>
          <TableCell className="text-right tabular-nums">{FINDINGS.length}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

// a row marked data-state="selected" keeps the fill a hovered row gets
export const SelectedRow: Story = {
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>{rows('Medium')}</TableBody>
    </Table>
  ),
};

export const NoRows: Story = {
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>
        <TableRow>
          <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
            No findings for example.com
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

// a table wider than its container scrolls sideways inside it
export const Overflowing: Story = {
  render: args => (
    <div className="w-72">
      <Table {...args}>
        {head}
        <TableBody>{rows()}</TableBody>
      </Table>
    </div>
  ),
};
