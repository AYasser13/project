import { DashboardLayout } from "./_components/dashboard-layout";

export default function StoreDashboardLayout(props: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{props.children}</DashboardLayout>;
}
