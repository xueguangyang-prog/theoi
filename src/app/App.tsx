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
            <SideNavCollapseButton label="Toggle navigation">
              <Icon icon="menu" />
            </SideNavCollapseButton>
          }
        />
      }
    >
      <SideNavSection title="Workspace">
        <SideNavItem label="Contacts" icon="people" href="/contacts" isSelected />
      </SideNavSection>
    </SideNav>
  );

  return (
    <AppShell height="fill" sideNav={sideNav}>
      <ContactsPage />
    </AppShell>
  );
}
