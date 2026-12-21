import { AppShell } from "@astryxdesign/core/AppShell";
import { Icon } from "@astryxdesign/core/Icon";
import { VStack } from "@astryxdesign/core/VStack";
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
            <SideNavCollapseButton label="切换导航">
              <Icon icon="menu" />
            </SideNavCollapseButton>
          }
        />
      }
    >
      <SideNavSection title="工作区">
        <SideNavItem label="往来单位" icon="people" href="/contacts" isSelected />
      </SideNavSection>
    </SideNav>
  );

  return (
    <AppShell height="fill" sideNav={sideNav}>
      <VStack gap={4} padding={4}>
        <ContactsPage />
      </VStack>
    </AppShell>
  );
}
