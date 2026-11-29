import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/modules/docs/layout';

export default function Layout({ children }: LayoutProps<'/'>) {
  return <HomeLayout {...baseOptions()}>{children}</HomeLayout>;
}
