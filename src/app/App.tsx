import { AppShell } from "@astryxdesign/core/AppShell";
import { Icon } from "@astryxdesign/core/Icon";
import { SideNav, SideNavCollapseButton, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import ContactsPage from "../models/contacts/components/ContactsPage";

export default function App() {
  const sideNav = (
    <SideNav
      collapsible={{ hasButton: false }}
      header={
        <SideNavHeading
          heading="theoi"
          headerEndContent={
            <SideNavCollapseButton label="Collapse navigation">
              <Icon icon="menu" />
            </SideNavCollapseButton>
          }
        />
      }
    >
      <SideNavSection title="Workspace">
        <SideNavItem label="Overview" icon="home" href="/" />
        <SideNavItem label="Contacts" icon="people" href="/contacts" isSelected />
        <SideNavItem label="Products" icon="box" href="/products" />
        <SideNavItem label="CRM" icon="chat" href="/crm" />
      </SideNavSection>
      <SideNavSection title="Trade">
        <SideNavItem label="Pricing" icon="tag" href="/pricing" />
        <SideNavItem label="Quotations" icon="document" href="/quotations" />
        <SideNavItem label="Sales Orders" icon="cart" href="/sales" />
        <SideNavItem label="Purchases" icon="truck" href="/purchases" />
      </SideNavSection>
      <SideNavSection title="Operations">
        <SideNavItem label="Inventory" icon="package" href="/inventory" />
        <SideNavItem label="Logistics" icon="shipping" href="/logistics" />
        <SideNavItem label="Finance" icon="wallet" href="/finance" />
        <SideNavItem label="Reports" icon="chart" href="/reports" />
      </SideNavSection>
    </SideNav>
  );

  return (
    <AppShell height="fill" sideNav={sideNav}>
      <ContactsPage />
    </AppShell>
  );
}
