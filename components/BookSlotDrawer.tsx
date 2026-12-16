"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { WarningCircle, X } from "@phosphor-icons/react";
import { AIBox } from "./AIBox";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Chip } from "./Chip";
import { Drawer } from "./Drawer";
import { SOURCE_ICON } from "./FeedCard";
import { bookCopy as t, bookingData, people, type Booking, type FeedItem } from "@/data/mock-data";

const LOAD_MS = 400; // how long the slot skeleton shows
const SEND_MS = 600; // how long Send Invite runs

/** Right drawer to book a 15-minute unblock meeting. The manager picks; nothing is booked until Send Invite. */
export function BookSlotDrawer({
  open,
  item,
  booking,
  onClose,
  onSend,
  onCancelMeeting,
  onNudge,
}: {
  open: boolean;
  item: FeedItem;
  booking?: Booking;
  onClose: () => void;
  onSend: (b: Booking) => void;
  onCancelMeeting: () => void;
  onNudge: () => void;
}) {
  const data = bookingData[item.id];
  const demoFail = useSearchParams().get("demo") === "fail";
  const Icon = SOURCE_ICON[item.src];
  const [loading, setLoading] = useState(true);
  const [rescheduling, setRescheduling] = useState(false);
  const [slotId, setSlotId] = useState<string | null>(booking ? null : data?.slots.find((s) => s.pick)?.id ?? null);
  const [attendees, setAttendees] = useState<string[]>(booking?.attendees ?? data?.people ?? []);
  const [agenda, setAgenda] = useState(booking?.agenda ?? data?.agenda ?? "");
  const [meet, setMeet] = useState(booking?.meet ?? true);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(false);
  const failedOnce = useRef(false); // ?demo=fail: the first try fails, Retry works
  const alive = useRef(true);
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; }, [open]);

  // Skeleton cards for ~400ms, then the slots.
  useEffect(() => {
    const id = setTimeout(() => setLoading(false), LOAD_MS);
    return () => { clearTimeout(id); alive.current = false; };
  }, []);

  const waitingId = data?.waitingOn ?? item.owner;
  const waitingName = waitingId === "AS" ? `${people.AS.name} (you)` : people[waitingId].name;
  const ownerName = people[data?.owner ?? item.owner].name;
  const booked = !!booking && !rescheduling;
  const slot = data?.slots.find((s) => s.id === slotId);
  const noAttendee = attendees.length === 0;
  const disabledWhy = !slot ? t.pickSlot : noAttendee ? t.needAttendee : undefined;

  const send = () => {
    if (!slot || noAttendee || busy) return;
    setFail(false);
    setBusy(true);
    setTimeout(() => {
      if (!alive.current || !openRef.current) { setBusy(false); return; }
      setBusy(false);
      if (demoFail && !failedOnce.current) { failedOnce.current = true; setFail(true); return; }
      onSend({ slotId: slot.id, day: slot.day, time: slot.time, attendees, agenda: agenda.trim(), meet, bookedAt: Date.now() });
    }, SEND_MS);
  };
  const startReschedule = () => { setRescheduling(true); setSlotId(null); setFail(false); };

  let footer: React.ReactNode;
  if (booked) {
    footer = (
      <>
        <Button variant="secondary" onClick={onCancelMeeting}>{t.cancelMeeting}</Button>
        <Button onClick={startReschedule}>{t.reschedule}</Button>
      </>
    );
  } else if (!data) {
    footer = <Button variant="secondary" onClick={onClose}>{t.close}</Button>;
  } else {
    footer = (
      <>
        <Button variant="secondary" onClick={onClose} disabled={busy}>{t.cancel}</Button>
        <span title={disabledWhy}>
          <Button onClick={send} disabled={!!disabledWhy || loading || busy} aria-busy={busy || undefined}>
            {busy && <span aria-hidden className="spinner" />}
            {t.send}
          </Button>
        </span>
      </>
    );
  }

  return (
    <Drawer open={open} onClose={onClose} title={t.title} footer={footer} bodyClassName="px-5 pb-5 pt-4">
      {/* item header */}
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={item.src}>
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold leading-6">{item.title}</h3>
          <p className="text-[13px] text-text-2">{t.waitingLine(waitingName, ownerName)}</p>
        </div>
      </div>

      {!data && (
        <div className="mt-6 rounded-card border border-line px-5 py-8 text-center">
          <p className="text-[14px] font-medium">{t.noSlots}</p>
          <p className="mt-1 text-[13px] text-text-2">{t.noSlotsHint}</p>
          <Button variant="secondary" className="mt-4" onClick={onNudge}>{t.nudgeInstead}</Button>
        </div>
      )}

      {data && booked && booking && (
        <>
          <div className="mt-4 rounded-card border border-line bg-[#FBF8F3] p-4">
            <p className="flex items-center gap-2 text-[14px] font-semibold"><Chip>{t.chipShort}</Chip>{t.alreadyTitle(t.when(booking))}</p>
            <p className="mt-1 text-[13px] text-text-2">{t.alreadyHint}</p>
          </div>
          <Attendees ids={booking.attendees} />
          <h4 className="mt-5 text-[14px] font-semibold">{t.agendaTitle}</h4>
          <p className="mt-1 whitespace-pre-line text-[14px] leading-5">{booking.agenda}</p>
          <p className="mt-3 text-[13px] text-text-2">{booking.meet ? "Google Meet link included" : "No Google Meet link"}</p>
          <Privacy />
        </>
      )}

      {data && !booked && (
        <>
          <AIBox className="mt-4 p-3" label="AI PICK">
            <p className="text-[14px]">{data.note}</p>
            <p className="mt-1 text-[12px] text-text-2">{t.source}</p>
          </AIBox>

          <h4 className="mt-5 text-[14px] font-semibold">{t.slotsTitle}</h4>
          {loading ? (
            <ul aria-busy aria-label={t.loading} className="mt-2 space-y-2">
              {[0, 1, 2].map((i) => <li key={i} className="shimmer-soft h-[58px] rounded-card border border-line" />)}
            </ul>
          ) : (
            <div role="radiogroup" aria-label={t.slotsLabel} className="mt-2 space-y-2">
              {data.slots.map((s) => {
                const on = slotId === s.id;
                const isCurrent = !!booking && booking.slotId === s.id;
                return (
                  <label
                    key={s.id}
                    className={`flex items-center gap-3 rounded-card border px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-flame ${
                      isCurrent ? "cursor-not-allowed border-line opacity-60" : on ? "cursor-pointer border-flame bg-flame-wash" : "cursor-pointer border-line hover:bg-flame-wash"
                    }`}
                  >
                    <input type="radio" name="slot" value={s.id} checked={on} disabled={isCurrent} onChange={() => setSlotId(s.id)} className="h-4 w-4 shrink-0 accent-[#D23E00]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold">{t.days[s.day]} · {s.time}</span>
                      <span className="block text-[12px] text-text-2">{t.minutes}</span>
                    </span>
                    {s.pick && <Chip>{t.aiPick}</Chip>}
                    {isCurrent && <Chip>{t.current}</Chip>}
                  </label>
                );
              })}
            </div>
          )}

          <Attendees ids={attendees} onRemove={(id) => setAttendees((a) => a.filter((x) => x !== id))} />

          <label htmlFor="book-agenda" className="mt-5 block text-[14px] font-semibold">{t.agendaTitle}</label>
          <textarea
            id="book-agenda"
            rows={4}
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
            aria-label={t.agendaLabel}
            className="mt-1 w-full resize-none rounded-control border border-line-strong bg-white px-3 py-2 text-[14px] leading-5 text-espresso outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
          />

          <label className="mt-3 flex cursor-pointer items-center gap-2 text-[14px]">
            <Checkbox checked={meet} onChange={() => setMeet((m) => !m)} label={t.meet} />
            {t.meet}
          </label>

          {fail && (
            <p role="alert" className="mt-4 flex items-center gap-2 text-[13px] text-[#A1170F]">
              <WarningCircle size={16} weight="fill" aria-hidden />
              <span>{t.failed}</span>
              <button type="button" onClick={send} disabled={busy} className="cursor-pointer rounded-sm font-semibold underline-offset-2 hover:underline disabled:opacity-60">{t.retry}</button>
            </p>
          )}
          <Privacy />
        </>
      )}
    </Drawer>
  );
}

function Privacy() {
  return <p className="mt-5 text-[12px] leading-4 text-text-2">{t.privacy}</p>;
}

/** The organiser (you) plus the people invited. Everyone but the organiser can be removed. */
function Attendees({ ids, onRemove }: { ids: string[]; onRemove?: (id: string) => void }) {
  return (
    <>
      <h4 className="mt-5 text-[14px] font-semibold">{t.attendeesTitle}</h4>
      <ul className="mt-2 space-y-1">
        <li className="flex items-center gap-3 rounded-control px-1 py-1">
          <Avatar id="AS" />
          <span className="flex-1 text-[14px]">{t.you}</span>
          <span className="text-[12px] text-text-2">{t.organiser}</span>
        </li>
        {ids.map((id) => (
          <li key={id} className="flex items-center gap-3 rounded-control px-1 py-1">
            <Avatar id={id} />
            <span className="flex-1 text-[14px]">{people[id].name}</span>
            {onRemove && (
              <button
                type="button"
                aria-label={t.remove(people[id].name)}
                title={t.remove(people[id].name)}
                onClick={() => onRemove(id)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-control text-text-3 hover:bg-flame-wash hover:text-[#8F2A00]"
              >
                <X size={16} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
