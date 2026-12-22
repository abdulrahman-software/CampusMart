export default function StoreTemplate({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="route-transition">{children}</div>;
}
