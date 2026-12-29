import { SETTINGS_COMMUNITY_PAGE } from '@/settings/community/constants/SettingsCommunityPage';
import { SETTINGS_COMMUNITY_SECTION_IDS } from '@/settings/community/constants/SettingsCommunitySectionIds';
import { SETTINGS_COMMUNITY_TAB_ID } from '@/settings/community/constants/SettingsCommunityTabId';
import { SettingsDiscoveryHeroCard } from '@/settings/components/SettingsDiscoveryHeroCard';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsSectionAnchor } from '@/settings/components/SettingsSectionAnchor';
import { SettingsLabContent } from '@/settings/lab/components/SettingsLabContent';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { Section } from 'twenty-ui/components/layout';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';
import coverDark from '~/pages/settings/community/assets/cover-dark.png';
import coverLight from '~/pages/settings/community/assets/cover-light.png';
import { useLingui } from '@lingui/react/macro';

const SETTINGS_COMMUNITY_HERO_INSTANCE_ID_PREFIX = 'settings-community-hero';

const COMMUNITY_SECTIONS =
  SETTINGS_COMMUNITY_PAGE.tabs[SETTINGS_COMMUNITY_TAB_ID].sections;

export const SettingsCommunity = () => {
  const { t } = useLingui();
  const pageLabel = t(SETTINGS_COMMUNITY_PAGE.label);

  return (
    <SettingsPageLayout
      title={pageLabel}
      links={[
        {
          children: t`Other`,
          href: getSettingsPath(SettingsPath.Community),
        },
        { children: pageLabel },
      ]}
    >
      <SettingsPageContainer>
        <Section.Root>
          <SettingsDiscoveryHeroCard
            lightSrc={coverLight}
            darkSrc={coverDark}
            instanceIdPrefix={SETTINGS_COMMUNITY_HERO_INSTANCE_ID_PREFIX}
            tabs={[]}
          />
        </Section.Root>

        <SettingsSectionAnchor
          sectionId={SETTINGS_COMMUNITY_SECTION_IDS.FEATURES}
        >
          <Section.Root>
            <Section.Header
              title={t(
                COMMUNITY_SECTIONS[SETTINGS_COMMUNITY_SECTION_IDS.FEATURES]
                  .label,
              )}
              description={t`Try our upcoming features. Note they are still in beta. Please bear with us and report any issues you find.`}
            />
            <SettingsLabContent />
          </Section.Root>
        </SettingsSectionAnchor>
      </SettingsPageContainer>
    </SettingsPageLayout>
  );
};
