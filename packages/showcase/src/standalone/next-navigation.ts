// next/navigation, for the standalone server: the hooks answer for a single page that goes
// nowhere

export const usePathname = () => '/';
export const useParams = () => ({});
export const useSearchParams = () => new URLSearchParams();
export const useSelectedLayoutSegment = () => null;
export const useSelectedLayoutSegments = () => [];
export const useRouter = () => ({
  push: () => {},
  replace: () => {},
  prefetch: () => {},
  back: () => {},
  forward: () => {},
  refresh: () => {},
});
export const notFound = () => {
  throw new Error('notFound()');
};
export const redirect = (href: string) => {
  throw new Error(`redirect(${href})`);
};
