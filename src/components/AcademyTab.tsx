import { useState } from 'react';
import { ChevronRight, ExternalLink } from 'lucide-react';
import {
  ACADEMY_BUILDING_COST,
  ACADEMY_BUILDING_DURATION_DAYS,
  ACADEMY_BUILDING_SPECS,
  ACADEMY_SKILL_GUIDE,
  COMMUNITY_CONTACTS,
  FAQ_ITEMS,
  PARTY_WHATSAPP_GROUP_URL,
  WHATSAPP_GROUP_URL,
  type AcademyBuildingType,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import { calculateAcademyUpgrade, formatNumberID } from '../utils/guideLogic';
import { ZoomableFigure } from './ZoomableFigure';

interface AcademyTabProps {
  onZoomImage: (asset: GuideImageAsset) => void;
}

export function AcademyTab({ onZoomImage }: AcademyTabProps) {
  const [buildingType, setBuildingType] = useState<AcademyBuildingType>('artileri');
  const [currentBuildings, setCurrentBuildings] = useState(47);
  const [targetBonus, setTargetBonus] = useState(15);

  const buildingSpec = ACADEMY_BUILDING_SPECS[buildingType];
  const upgrade = calculateAcademyUpgrade(buildingSpec, currentBuildings, targetBonus);

  const handleSwitchBuildingType = (nextType: AcademyBuildingType) => {
    setBuildingType(nextType);
    if (nextType === 'artileri') {
      setCurrentBuildings(47);
      setTargetBonus(15);
    } else {
      setCurrentBuildings(72);
      setTargetBonus(20);
    }
  };

  return (
    <div className="space-y-10 panel-enter">
      {/* Split Editorial Header */}
      <header className="grid md:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-hairline">
        <div className="md:col-span-7">
          <p className="text-xs font-medium text-brand-ink">
            Bab 06 · Akademi Militer
          </p>
          <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.2] tracking-[-0.01em] text-balance">
            Kurikulum {COMMUNITY_CONTACTS.academy}
          </h1>
          <p className="mt-3 text-[15px] text-ink-secondary leading-[1.7] max-w-[52ch]">
            Akademi Militer adalah <strong className="font-semibold text-ink">buff sementara</strong>{' '}
            yang runtuh setelah 7 hari, dan ambang persenannya menyesuaikan peringkat pemain. Paling
            optimal digunakan oleh pemain Premium.
          </p>
        </div>
        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.academyHall}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      {/* Primary Interactive Workbench — Kalkulator Akademi */}
      <section id="academyCalcSection" aria-labelledby="academy-calc-heading" className="workbench p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
          <div>
            <h2 id="academy-calc-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
              Kalkulator Akademi Artileri &amp; Teknik
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
              Biaya Rp{formatNumberID(ACADEMY_BUILDING_COST)} per bangunan, aktif selama{' '}
              {ACADEMY_BUILDING_DURATION_DAYS} hari.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded border border-hairline p-1 self-start"
            role="group"
            aria-label="Pilih jenis akademi militer"
          >
            <button
              type="button"
              aria-pressed={buildingType === 'artileri'}
              onClick={() => handleSwitchBuildingType('artileri')}
              className={`min-h-[38px] sm:min-h-0 rounded px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                buildingType === 'artileri'
                  ? 'bg-brand text-brand-solid-fg'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Artileri (Damage)
            </button>
            <button
              type="button"
              aria-pressed={buildingType === 'teknik'}
              onClick={() => handleSwitchBuildingType('teknik')}
              className={`min-h-[38px] sm:min-h-0 rounded px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                buildingType === 'teknik'
                  ? 'bg-info-soft text-info'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Teknik (Skill)
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                  Bangunan aktif saat ini
                </span>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={currentBuildings}
                  onChange={(e) => setCurrentBuildings(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                  Target bonus
                </span>
                <select
                  value={targetBonus}
                  onChange={(e) => setTargetBonus(Number(e.target.value))}
                  className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink focus:border-brand transition-colors"
                >
                  {buildingSpec.tiers.map((tier) => (
                    <option key={tier.bonusPercent} value={tier.bonusPercent}>
                      +{tier.bonusPercent}% ({tier.requiredBuildings} bgn)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <dl className="divide-y divide-hairline border-y border-hairline text-xs sm:text-sm">
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">Jenis Efek</dt>
                <dd className="text-ink font-medium text-right">{buildingSpec.effectLabel}</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">Bonus Saat Ini</dt>
                <dd className="font-mono font-semibold text-accent tabular-nums">
                  +{upgrade.currentBonusPercent}%
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">
                  Tambahan ke +{upgrade.targetBonusPercent}% ({upgrade.targetRequiredBuildings} bgn)
                </dt>
                <dd className="font-mono font-semibold text-positive-ink tabular-nums">
                  +{upgrade.buildingsNeeded} bangunan
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">Estimasi Biaya Bangun</dt>
                <dd className="font-mono text-base font-semibold text-brand-ink tabular-nums">
                  Rp{formatNumberID(upgrade.totalCost)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-hairline-strong text-ink-secondary">
                  <th className="pr-3.5 py-2.5 font-semibold">Bonus</th>
                  <th className="px-3.5 py-2.5 font-semibold">Syarat</th>
                  <th className="pl-3.5 py-2.5 font-semibold text-right">Status Anda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {[...buildingSpec.tiers].reverse().map((tier) => {
                  const isCurrent = upgrade.currentBonusPercent === tier.bonusPercent;
                  const reached = currentBuildings >= tier.requiredBuildings;
                  const needed = Math.max(0, tier.requiredBuildings - currentBuildings);
                  return (
                    <tr key={tier.bonusPercent} className={isCurrent ? 'bg-brand-soft' : ''}>
                      <td className="pr-3.5 py-2 font-mono font-semibold text-ink tabular-nums">
                        +{tier.bonusPercent}%
                      </td>
                      <td className="px-3.5 py-2 font-mono text-ink-secondary tabular-nums">
                        {tier.requiredBuildings} bangunan
                      </td>
                      <td
                        className={`pl-3.5 py-2 text-right font-mono tabular-nums ${
                          isCurrent
                            ? 'text-brand-ink font-semibold'
                            : reached
                              ? 'text-positive-ink'
                              : 'text-ink-muted'
                        }`}
                      >
                        {isCurrent ? 'Sekarang' : reached ? 'Tercapai' : `+${needed} lagi`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Authentic In-Game Screenshots Gallery */}
      <section aria-labelledby="academy-shots-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2.5">
          <h2 id="academy-shots-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Rujukan Layar Asli dalam Game
          </h2>
          <p className="text-xs text-ink-muted">Klik gambar untuk memperbesar</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-5 items-start">
          <ZoomableFigure
            asset={GUIDE_IMAGES.militaryAcademyOverview}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="h-[340px] border border-hairline bg-surface-inset"
          />
          <ZoomableFigure
            asset={GUIDE_IMAGES.artilleryThresholds}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="h-[340px] border border-hairline bg-surface-inset"
          />
          <ZoomableFigure
            asset={GUIDE_IMAGES.engineeringThresholds}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="h-[340px] border border-hairline bg-surface-inset"
          />
        </div>
      </section>

      {/* Open Usage Recommendation */}
      <section aria-labelledby="academy-usage-heading" className="border-t border-hairline-strong pt-8 space-y-5">
        <h2 id="academy-usage-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Kapan Sebaiknya Membangun Akademi?
        </h2>

        <div className="grid md:grid-cols-2 gap-8 text-sm">
          <div className="space-y-3">
            <h3 className="font-sans text-[15px] font-semibold text-ink">
              Akademi Teknik (Pengurangan Waktu Skill)
            </h3>
            <p className="text-ink-secondary leading-[1.65]">
              Paling terasa saat level akun di atas 70 dan level skill 100 ke atas. Bangun bertahap
              sesuai anggaran uang:
            </p>
            <dl className="divide-y divide-hairline border-y border-hairline">
              {ACADEMY_SKILL_GUIDE.map((row) => (
                <div key={row.range} className="py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-xs font-medium text-ink whitespace-nowrap">{row.range}</dt>
                  <dd className="text-accent font-semibold text-right tabular-nums">{row.target}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-sans text-[15px] font-semibold text-ink">
              Akademi Artileri (Bonus Damage Perang)
            </h3>
            <p className="text-ink-secondary leading-[1.65]">
              Tepat dipakai saat ada perang besar dan tim membutuhkan tambahan damage per hit yang
              tinggi.
            </p>
            <p className="text-ink-secondary leading-[1.65]">
              Jangan membangun terlalu banyak sekaligus. Sesuaikan dengan kebutuhan perang dan
              kesanggupan uang karena setiap bangunan hanya bertahan{' '}
              <strong className="font-semibold text-ink">7 hari</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Expandable FAQ — Open Hairline Accordion */}
      <section aria-labelledby="faq-heading" className="border-t border-hairline pt-8 space-y-2">
        <h2 id="faq-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink pb-3 border-b border-hairline-strong">
          Pertanyaan yang Sering Diajukan
        </h2>
        <div className="divide-y divide-hairline">
          {FAQ_ITEMS.map((item) => (
            <details key={item.id} className="py-4 group">
              <summary className="flex items-center justify-between gap-4 text-sm sm:text-[15px] font-medium text-ink hover:text-brand-ink transition-colors">
                <span>
                  <span className="text-xs text-ink-muted mr-2 font-normal">
                    {item.category} ·
                  </span>
                  {item.question}
                </span>
                <ChevronRight
                  className="chev h-4 w-4 shrink-0 text-brand transition-transform"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2 text-sm text-ink-secondary leading-[1.65] max-w-[62ch]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Open Community Channels Row */}
      <section
        aria-labelledby="community-channels-heading"
        className="border-t border-hairline-strong pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
      >
        <div className="space-y-1">
          <h2 id="community-channels-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Kanal Koordinasi Resmi
          </h2>
          <p className="text-sm text-ink-secondary leading-[1.65]">
            Order perang: <strong className="font-semibold text-ink">{COMMUNITY_CONTACTS.warOrder}</strong> ·
            Tanya jawab: <strong className="font-semibold text-ink">{COMMUNITY_CONTACTS.questions}</strong> ·{' '}
            {COMMUNITY_CONTACTS.party}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={PARTY_WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded border border-brand/55 px-4 py-2.5 text-xs font-semibold text-brand-ink hover:bg-brand-soft transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Grup WA Partai PDI-P
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded border border-positive/55 px-4 py-2.5 text-xs font-semibold text-positive-ink hover:bg-positive-soft transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Grup WA Komunitas
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
