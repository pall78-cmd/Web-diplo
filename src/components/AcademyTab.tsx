import { useState } from 'react';
import { ChevronRight, ExternalLink } from 'lucide-react';
import {
  ACADEMY_BUILDING_COST,
  ACADEMY_BUILDING_DURATION_DAYS,
  ACADEMY_BUILDING_SPECS,
  ACADEMY_SKILL_GUIDE,
  COMMUNITY_CONTACTS,
  FAQ_ITEMS,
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
    <div className="space-y-6 panel-enter">
      {/* Header */}
      <article className="panel-card p-6 sm:p-7">
        <p className="text-xs font-medium text-brand-ink mb-2">
          06 · Akademi Militer
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight text-balance">
          Kurikulum {COMMUNITY_CONTACTS.academy}
        </h1>
        <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-prose">
          Akademi Militer hanyalah <strong className="text-brand-ink">BUFF sementara</strong>{' '}
          (bangunan runtuh setelah 1 minggu / 7 hari), dan ambang persenannya terus berubah mengikuti
          peringkat pemain. Disarankan terutama untuk pemain <strong className="text-ink">Premium</strong>{' '}
          karena potensi buff lebih maksimal pada fitur Premium.
        </p>
      </article>

      {/* Rekomendasi Penggunaan Akademi Teknik & Artileri */}
      <section aria-labelledby="academy-usage-heading" className="panel-card p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-hairline">
          <h2 id="academy-usage-heading" className="font-serif text-xl font-bold text-ink">
            Kapan Sebaiknya Membangun Akademi?
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5 text-xs sm:text-sm">
          <div className="space-y-2">
            <h3 className="font-semibold text-info">Akademi Teknik (Pengurangan Waktu Skill)</h3>
            <p className="text-ink-muted leading-relaxed">
              Paling terasa saat <strong className="text-ink">Level akun &gt; 70</strong> dan{' '}
              <strong className="text-ink">Level Skill 100 ke atas</strong>. Bangun bertahap,
              sesuaikan dengan anggaran uang:
            </p>
            <dl className="divide-y divide-hairline border border-hairline rounded-lg bg-surface-inset px-3.5">
              {ACADEMY_SKILL_GUIDE.map((row) => (
                <div key={row.range} className="py-2 flex items-baseline justify-between gap-3">
                  <dt className="font-mono text-ink whitespace-nowrap">{row.range}</dt>
                  <dd className="text-accent font-semibold text-right">{row.target}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-brand-ink">Akademi Artileri (Bonus Damage Perang)</h3>
            <p className="text-ink-muted leading-relaxed">
              Bagus dipakai saat ada <strong className="text-ink">war besar</strong> dan tim
              membutuhkan tambahan damage per hit yang tinggi.
            </p>
            <p className="text-ink-muted leading-relaxed">
              Jangan memaksa bangun terlalu banyak sekaligus — selalu sesuaikan dengan kebutuhan
              perang dan kesanggupan uang Anda karena setiap bangunan hanya bertahan{' '}
              <strong className="text-ink">7 hari</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Real In-Game Military Academy Reference & Upgrade Calculator */}
      <section aria-labelledby="academy-calc-heading" className="panel-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
          <div>
            <p className="text-xs font-medium text-brand-ink">
              Panduan Layar &amp; Kalkulator
            </p>
            <h2 id="academy-calc-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
              Akademi Artileri &amp; Teknik (Bonus Bangunan)
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Biaya Rp{formatNumberID(ACADEMY_BUILDING_COST)} per bangunan · setiap bangunan runtuh{' '}
              {ACADEMY_BUILDING_DURATION_DAYS} hari setelah dibangun.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-lg bg-surface-elevated p-1 border border-hairline self-start"
            role="group"
            aria-label="Pilih jenis akademi militer"
          >
            <button
              type="button"
              aria-pressed={buildingType === 'artileri'}
              onClick={() => handleSwitchBuildingType('artileri')}
              className={`min-h-[40px] sm:min-h-0 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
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
              className={`min-h-[40px] sm:min-h-0 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                buildingType === 'teknik'
                  ? 'bg-info-soft text-info'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Teknik (Skill)
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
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
                  className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-secondary block mb-1.5">Target bonus</span>
                <select
                  value={targetBonus}
                  onChange={(e) => setTargetBonus(Number(e.target.value))}
                  className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink focus:border-brand transition-colors"
                >
                  {buildingSpec.tiers.map((tier) => (
                    <option key={tier.bonusPercent} value={tier.bonusPercent}>
                      +{tier.bonusPercent}% ({tier.requiredBuildings} bgn)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <dl className="divide-y divide-hairline border border-hairline rounded-lg bg-surface-inset px-4 text-xs sm:text-sm">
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

          <div className="lg:col-span-6 overflow-x-auto rounded-lg border border-hairline">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-elevated text-ink-secondary border-b border-hairline">
                  <th className="px-3.5 py-2.5 font-semibold">Bonus</th>
                  <th className="px-3.5 py-2.5 font-semibold">Syarat</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Status Anda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {[...buildingSpec.tiers].reverse().map((tier) => {
                  const isCurrent = upgrade.currentBonusPercent === tier.bonusPercent;
                  const reached = currentBuildings >= tier.requiredBuildings;
                  const needed = Math.max(0, tier.requiredBuildings - currentBuildings);
                  return (
                    <tr
                      key={tier.bonusPercent}
                      className={isCurrent ? 'bg-brand-soft' : 'hover:bg-surface-elevated/60'}
                    >
                      <td className="px-3.5 py-2 font-mono font-semibold text-ink tabular-nums">
                        +{tier.bonusPercent}%
                      </td>
                      <td className="px-3.5 py-2 font-mono text-ink-secondary tabular-nums">
                        {tier.requiredBuildings} bangunan
                      </td>
                      <td
                        className={`px-3.5 py-2 text-right font-mono tabular-nums ${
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

        {/* 3 Real In-Game Screenshots */}
        <div className="pt-4 border-t border-hairline space-y-3">
          <p className="text-xs text-ink-muted">
            Tangkapan layar asli dalam game (klik gambar untuk memperbesar):
          </p>
          <div className="grid sm:grid-cols-3 gap-4 items-start">
            <ZoomableFigure
              asset={GUIDE_IMAGES.militaryAcademyOverview}
              onZoom={onZoomImage}
              fit="contain"
              aspectClass="h-[340px] rounded-md border border-hairline"
            />
            <ZoomableFigure
              asset={GUIDE_IMAGES.artilleryThresholds}
              onZoom={onZoomImage}
              fit="contain"
              aspectClass="h-[340px] rounded-md border border-hairline"
            />
            <ZoomableFigure
              asset={GUIDE_IMAGES.engineeringThresholds}
              onZoom={onZoomImage}
              fit="contain"
              aspectClass="h-[340px] rounded-md border border-hairline"
            />
          </div>
        </div>
      </section>

      {/* Expandable FAQ */}
      <section aria-labelledby="faq-heading" className="panel-card p-5 sm:p-6">
        <h2 id="faq-heading" className="font-serif text-xl font-bold text-ink pb-3 border-b border-hairline">
          Pertanyaan yang Sering Diajukan
        </h2>
        <div className="divide-y divide-hairline">
          {FAQ_ITEMS.map((item) => (
            <details key={item.id} className="py-3.5 group">
              <summary className="flex items-center justify-between gap-4 text-sm font-medium text-ink hover:text-brand-ink transition-colors">
                <span>
                  <span className="text-[11px] text-ink-muted mr-2.5 font-normal">
                    {item.category}{' '}·{' '}
                  </span>
                  {item.question}
                </span>
                <ChevronRight
                  className="chev h-4 w-4 shrink-0 text-brand transition-transform"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed max-w-prose">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Community Channels Card */}
      <section aria-labelledby="community-channels-heading" className="panel-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h2 id="community-channels-heading" className="font-serif text-xl font-bold text-ink">
            Kanal Koordinasi Resmi
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
            Order perang: <strong className="text-accent">{COMMUNITY_CONTACTS.warOrder}</strong> ·
            Tanya jawab: <strong className="text-accent">{COMMUNITY_CONTACTS.questions}</strong> ·
            Partai: <strong className="text-ink">{COMMUNITY_CONTACTS.party}</strong>
          </p>
        </div>
        <a
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-positive/55 bg-positive-soft px-5 py-2.5 text-xs font-semibold text-positive-ink hover:bg-positive/20 transition-colors whitespace-nowrap shrink-0"
        >
          Gabung Grup WhatsApp
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
