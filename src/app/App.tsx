import { useCallback, useRef, useState } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { VStack } from "@astryxdesign/core/VStack";
import { SideNav, SideNavCollapseButton, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import ContactsPage from "../models/contacts/components/ContactsPage";

export default function App() {
  const logoutAction = useRef<() => void>(() => {});
  const [hasSession, setHasSession] = useState(false);
  const registerLogout = useCallback((handler: (() => void) | null) => {
    logoutAction.current = handler ?? (() => {});
    setHasSession(Boolean(handler));
  }, []);
  const sideNav = (
    <SideNav
      collapsible={{ hasButton: false }}
      footer={<Button label="退出登录" variant="secondary" onClick={() => logoutAction.current()} isDisabled={!hasSession} />}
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
      <VStack gap={4} padding={4} width="100%">
        <ContactsPage onRegisterLogout={registerLogout} />
      </VStack>
    </AppShell>
  );
}
