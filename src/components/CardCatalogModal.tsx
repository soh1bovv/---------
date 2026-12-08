import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Layers, Search, X } from 'lucide-react';
import {
  CARD_TIER_META,
  CARD_TIER_ORDER,
  GROUP_META,
  formatMoney,
  getCardCatalog,
} from '../shared/boardData';
import { CardTier, CatalogCard } from '../shared/types';
import { BrandLogo } from './BrandLogo';

interface CardCatalogModalProps {
  open: boolean;
  onClose: () => void;
}

type ScopeFilter = 'all' | 'board';

const SCOPE_OPTIONS: Array<{ id: ScopeFilter; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'board', label: 'На карте' },
];

export function CardCatalogModal({ open, onClose }: CardCatalogModalProps) {
  const [tierFilter, setTierFilter] = useState<'ALL' | CardTier>('ALL');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [query, setQuery] = useState('');

  const catalog = useMemo(() => getCardCatalog(), []);

  const stats = useMemo(() => {
    const onBoard = catalog.filter((c) => c.onBoard);
    const reserve = catalog.length - onBoard.length;
    const byTier: Record<CardTier, number> = {
      SSS: 0,
      SS: 0,
      S: 0,
      A: 0,
      B: 0,
      C: 0,
      D: 0,
    };
    for (const c of catalog) byTier[c.tier] += 1;
    return {
      total: catalog.length,
      onBoardCount: onBoard.length,
      reserve,
      byTier,
    };
  }, [catalog]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((card) => {
      if (tierFilter !== 'ALL' && card.tier !== tierFilter) return false;
      if (scopeFilter === 'board' && !card.onBoard) return false;
      if (q) {
        const hay = `${card.name} ${card.shortName} ${card.sector} ${card.tier} ${GROUP_META[card.group]?.label ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, tierFilter, scopeFilter, query]);

  const groupedByTier = useMemo(() => {
    const map: Record<CardTier, CatalogCard[]> = {
      SSS: [],
      SS: [],
      S: [],
      A: [],
      B: [],
      C: [],
      D: [],
    };
    for (const card of filtered) {
      map[card.tier].push(card);
    }
    return CARD_TIER_ORDER.filter((tier) => map[tier].length > 0).map((tier) => ({
      tier,
      cards: map[tier],
    }));
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-2 sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Каталог карточек игры"
            data-testid="card-catalog-modal"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[92dvh] sm:h-[86vh] max-h-[780px] w-full max-w-[920px] flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] bg-white border border-slate-200/90 shadow-[0_24px_70px_rgba(15,23,42,0.18)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#242F40] text-white">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                    Карточки игры
                  </h2>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    Всего: <strong className="font-mono-num text-slate-700">{stats.total}</strong>
                    {' · '}На карте:{' '}
                    <strong className="font-mono-num text-[#2E7D63]">
                      {stats.onBoardCount}
                    </strong>
                    {' · '}В резерве:{' '}
                    <strong className="font-mono-num text-slate-700">{stats.reserve}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть каталог карточек"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Toolbar — Clean 2-Row Layout */}
            <div className="space-y-2.5 border-b border-slate-100 bg-[#FAFBFD] px-4 py-2.5 sm:px-6 sm:py-3">
              {/* Row 1: Tier Tabs (Все + SSS .. D) */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 rounded-xl bg-[#EEF1F5] p-1">
                <button
                  type="button"
                  data-testid="catalog-tier-ALL"
                  onClick={() => setTierFilter('ALL')}
                  className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    tierFilter === 'ALL'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>Все</span>
                  <span className="font-mono-num text-[10.5px] opacity-70">{stats.total}</span>
                </button>
                {CARD_TIER_ORDER.map((tier) => {
                  const active = tierFilter === tier;
                  const meta = CARD_TIER_META[tier];
                  return (
                    <button
                      key={tier}
                      type="button"
                      data-testid={`catalog-tier-${tier}`}
                      onClick={() => setTierFilter(tier)}
                      className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                        active
                          ? 'bg-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                      style={active ? { color: meta.color } : undefined}
                    >
                      <span>{tier}</span>
                      <span className="font-mono-num text-[10.5px] opacity-70">
                        {stats.byTier[tier]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Scope Chips + Search */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SCOPE_OPTIONS.map((opt) => {
                    const active = scopeFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`catalog-scope-${opt.id}`}
                        onClick={() => setScopeFilter(opt.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#242F40] bg-[#242F40] text-white'
                            : 'border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative flex-1 sm:flex-none min-w-[160px]">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Поиск по бренду или отрасли..."
                    aria-label="Поиск карточек"
                    className="h-8 w-full sm:w-[230px] rounded-lg border border-slate-200/90 bg-white pl-8 pr-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Cards List Grouped by Tier */}
            <div className="flex-1 overflow-y-auto minimal-scroll px-4 py-3 sm:px-6 sm:py-4 space-y-5 sm:space-y-6">
              {groupedByTier.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-sm font-medium text-slate-400">
                  По выбранным фильтрам карточек не найдено.
                </div>
              ) : (
                groupedByTier.map(({ tier, cards }) => {
                  const tierMeta = CARD_TIER_META[tier];
                  return (
                    <section key={tier} data-testid={`catalog-section-${tier}`}>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="inline-flex items-center justify-center rounded-lg px-2.5 py-0.5 text-xs font-extrabold tracking-wide border"
                            style={{
                              color: tierMeta.color,
                              backgroundColor: tierMeta.softBg,
                              borderColor: `${tierMeta.borderColor}66`,
                            }}
                          >
                            {tier}
                          </span>
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-800 leading-tight">
                              {tierMeta.label}
                              <span className="ml-2 font-mono-num text-xs font-semibold text-slate-400">
                                {cards.length}
                              </span>
                            </h3>
                            <p className="text-[11px] font-medium text-slate-400">
                              {tierMeta.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
                        {cards.map((card) => {
                          const sectorColor = GROUP_META[card.group]?.color ?? '#3E4A5C';
                          const sectorLabel = GROUP_META[card.group]?.label ?? card.sector;
                          return (
                            <div
                              key={card.brandId}
                              data-testid={`catalog-card-${card.brandId}`}
                              className="relative overflow-hidden rounded-2xl border border-slate-200/85 bg-[#FAFBFD] transition-colors hover:border-slate-300 hover:bg-white"
                            >
                              {/* Thin Smooth Top Sector Gradient */}
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 h-[5px]"
                                style={{
                                  background: `linear-gradient(to bottom, ${sectorColor} 0%, ${sectorColor}D9 46%, transparent 100%)`,
                                }}
                              />

                              <div className="relative z-10 p-3 pt-3.5 flex flex-col justify-between gap-2.5">
                                <div className="flex items-start gap-2.5">
                                  <BrandLogo
                                    brandId={card.brandId}
                                    name={card.name}
                                    size={28}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="text-[13px] font-bold text-slate-800 truncate">
                                        {card.name}
                                      </span>
                                      <span
                                        className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold leading-none"
                                        style={{
                                          color: tierMeta.color,
                                          backgroundColor: tierMeta.softBg,
                                        }}
                                      >
                                        {card.tier}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                      {card.sector || sectorLabel}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px]">
                                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 truncate">
                                    <span
                                      className="h-1.5 w-1.5 rounded-full shrink-0"
                                      style={{ backgroundColor: sectorColor }}
                                    />
                                    <span className="truncate">{sectorLabel}</span>
                                  </span>

                                  {card.onBoard ? (
                                    <span className="font-mono-num font-bold text-[#2E7D63] shrink-0">
                                      На карте · {formatMoney(card.boardPrice ?? 0)}
                                    </span>
                                  ) : (
                                    <span className="font-semibold text-slate-400 shrink-0">
                                      Резерв
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
