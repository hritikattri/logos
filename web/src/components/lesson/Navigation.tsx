import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import type { ProgressSession } from '../../lib/progress';
import { restoreLearning } from '../learning/checkpoints';
export interface Navigation {
  index: number;
  total: number;
  title: string;
  back?: () => void;
  next?: () => void;
  nextLabel?: string;
}
type Register = (owner: string, nav: Navigation, priority: number) => () => void;
type SectionMenu = {
  kind: 'activity' | 'section';
  value: string;
  options: readonly { id: string; title: string }[];
  onChange: (id: string) => void;
};
const Menus = createContext<SectionMenu[]>([]);
const Context = createContext<{
  register: Register;
  registerMenu: (owner: string, menu: SectionMenu) => () => void;
  session: ProgressSession;
} | null>(null);
/** One navigation dock per lesson. A frame replaces chapter navigation while it is mounted. */
export function LessonNavigation({
  session,
  children,
}: {
  session: ProgressSession;
  children: ReactNode;
}) {
  const entries = useRef(new Map<string, { nav: Navigation; priority: number }>()),
    [nav, setNav] = useState<Navigation | null>(null);
  const menus = useRef(new Map<string, SectionMenu>()),
    [menuList, setMenuList] = useState<SectionMenu[]>([]);
  const registerMenu = useCallback((owner: string, menu: SectionMenu) => {
    const refresh = () =>
      setMenuList([...menus.current.values()].sort((a, b) => a.kind.localeCompare(b.kind)));
    menus.current.set(owner, menu);
    refresh();
    return () => {
      menus.current.delete(owner);
      refresh();
    };
  }, []);
  const register = useCallback<Register>((owner, next, priority) => {
    const refresh = () =>
      setNav([...entries.current.values()].sort((a, b) => b.priority - a.priority)[0]?.nav ?? null);
    entries.current.set(owner, { nav: next, priority });
    refresh();
    return () => {
      entries.current.delete(owner);
      refresh();
    };
  }, []);
  const value = useMemo(
    () => ({ register, registerMenu, session }),
    [register, registerMenu, session],
  );
  function move(action?: () => void, scroll = true) {
    if (!action) return;
    action();
    if (!scroll) return;
    const content = document.getElementById('lesson-content');
    if (content && content.getBoundingClientRect().top < 0)
      content.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        !event.key.startsWith('Arrow') ||
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])')
      )
        return;
      const target = event.target;
      if (
        target instanceof Element &&
        !target.closest('.lesson-dock') &&
        target.closest(
          'input, textarea, select, button, a, summary, [contenteditable], [role="slider"], [role="application"], [tabindex]:not([tabindex="-1"])',
        )
      )
        return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const forward = event.key === 'ArrowRight';
        const action = forward ? nav?.next : nav?.back;
        if (!action) return;
        event.preventDefault();
        move(action, !(forward && nav?.nextLabel === 'Try it'));
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        const { all, selected, choose } = sectionChoices(menuList);
        const index = all.findIndex((option) => option.key === selected);
        if (index < 0 || all.length < 2) return;
        event.preventDefault();
        const next = all[index + (event.key === 'ArrowDown' ? 1 : -1)];
        if (next) move(() => choose(next.key));
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, menuList]);
  return (
    <Context.Provider value={value}>
      <Menus.Provider value={menuList}>
        {children}
        {nav && (
          <nav className="lesson-dock" aria-label="Lesson navigation">
            <button className="lesson-back" disabled={!nav.back} onClick={() => move(nav.back)}>
              <ArrowLeft size={17} />
              Back
            </button>
            <div className="lesson-dock-position">
              <span>
                {nav.index + 1} / {nav.total}
              </span>
              <strong>{nav.title}</strong>
              <small className="lesson-key-hint">← → steps · ↑ ↓ sections</small>
            </div>
            <button
              className="lesson-next"
              disabled={!nav.next}
              onClick={() => move(nav.next, nav.nextLabel !== 'Try it')}
            >
              {nav.nextLabel === 'Try it' ? 'Try it' : 'Next'}
              <ArrowRight size={17} />
            </button>
          </nav>
        )}
      </Menus.Provider>
    </Context.Provider>
  );
}
export function useLessonNavigation(nav: Navigation, priority = 1) {
  const context = useContext(Context),
    owner = useId(),
    latest = useRef(nav);
  latest.current = nav;
  const hasBack = !!nav.back,
    hasNext = !!nav.next;
  useEffect(
    () =>
      nav.total > 0
        ? context?.register(
            owner,
            {
              index: nav.index,
              total: nav.total,
              title: nav.title,
              nextLabel: nav.nextLabel,
              back: hasBack ? () => latest.current.back?.() : undefined,
              next: hasNext ? () => latest.current.next?.() : undefined,
            },
            priority,
          )
        : undefined,
    [context, owner, nav.index, nav.total, nav.title, nav.nextLabel, hasBack, hasNext, priority],
  );
}
export function SectionPicker({
  label = 'Lesson section',
  value,
  options,
  onChange,
}: {
  label?: string;
  value: string;
  options: readonly { id: string; title: string }[];
  onChange: (id: string) => void;
}) {
  const id = useId(),
    context = useContext(Context),
    latest = useRef(onChange);
  latest.current = onChange;
  const signature = JSON.stringify(options),
    kind = label === 'Lesson activity' ? 'activity' : 'section';
  useEffect(
    () =>
      context?.registerMenu(id, {
        kind,
        value,
        options: JSON.parse(signature),
        onChange: (next) => latest.current(next),
      }),
    [context, id, kind, value, signature],
  );
  return null;
}
function sectionChoices(menus: SectionMenu[]) {
  const hasSections = menus.some((m) => m.kind === 'section'),
    groups = menus.map((m) => ({
      ...m,
      options: m.options.filter(
        (o) => !(hasSections && m.kind === 'activity' && o.id === 'reading'),
      ),
    })),
    current = menus.find((m) => m.kind === 'section') ?? menus[0];
  const all = groups.flatMap((m) => m.options.map((o) => ({ key: m.kind + '/' + o.id, ...o }))),
    selected = current ? current.kind + '/' + current.value : '';
  function choose(key: string) {
    const [kind, ...parts] = key.split('/');
    menus.find((m) => m.kind === kind)?.onChange(parts.join('/'));
  }
  return { groups, all, selected, choose };
}
/** Render one predictable menu, including additional examples when an older reading is open. */
export function LessonSectionMenu() {
  const menus = useContext(Menus),
    id = useId();
  if (!menus.length) return null;
  const { groups, all, selected, choose } = sectionChoices(menus);
  return (
    <div className="lesson-section-picker">
      <label htmlFor={id}>Lesson section</label>
      <div>
        <select id={id} value={selected} onChange={(e) => choose(e.target.value)}>
          {groups.map((g) =>
            groups.length > 1 ? (
              <optgroup key={g.kind} label={g.kind === 'activity' ? 'Activities' : 'Examples'}>
                {g.options.map((o) => (
                  <option key={o.id} value={g.kind + '/' + o.id}>
                    {o.title}
                  </option>
                ))}
              </optgroup>
            ) : (
              g.options.map((o) => (
                <option key={o.id} value={g.kind + '/' + o.id}>
                  {o.title}
                </option>
              ))
            ),
          )}
        </select>
        <ChevronDown size={17} aria-hidden="true" />
      </div>
      <span>
        {all.findIndex((o) => o.key === selected) + 1} of {all.length}
      </span>
    </div>
  );
}
export function FramePicker({
  titles,
  index,
  onChange,
}: {
  titles: readonly string[];
  index: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div className="lesson-frame-picker">
      <label htmlFor={id}>Explanation</label>
      <div>
        <select id={id} value={index} onChange={(e) => onChange(Number(e.target.value))}>
          {titles.map((title, i) => (
            <option key={`${i}:${title}`} value={i}>
              {i + 1}. {title}
            </option>
          ))}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </div>
    </div>
  );
}
export function useSavedFrame(key: string, count: number) {
  const context = useContext(Context),
    [index, setIndex] = useState(() =>
      Math.min(
        count - 1,
        restoreLearning(context?.session.getSnapshot().progress?.state.learning).frames?.[key] ?? 0,
      ),
    );
  const choose = (n: number) => {
    const next = Math.max(0, Math.min(count - 1, n));
    setIndex(next);
    if (context) {
      const current = context.session.getSnapshot().progress,
        learning = restoreLearning(current?.state.learning);
      learning.frames = { ...learning.frames, [key]: next };
      context.session.update({ state: { ...current?.state, learning } });
    }
  };
  return [Math.min(index, count - 1), choose] as const;
}
