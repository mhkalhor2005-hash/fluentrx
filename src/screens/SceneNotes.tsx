import { IconBtn, SpeakerIcon } from '../components/ui'
import type { Scene } from '../data/scenes'
import type { SceneTip } from '../lib/scenes'
import { speak } from '../lib/speech'
import { SaveBtn } from './SongPlayer'

/** Grammar and usage points of a scene: our own checked one first, then what the AI found in the dialogue. */
export default function SceneNotes({ scene, tips }: { scene: Scene; tips?: SceneTip[] }) {
  return (
    <div className="space-y-3 pb-2">
      <p className="text-sm leading-7 text-slate-300">{scene.about}</p>
      <Tip t={scene.note} scene={scene} />
      {tips?.length ? (
        <>
          <h3 className="px-1 pt-2 font-extrabold">در همین صحنه بشنو</h3>
          {tips.map(t => <Tip key={t.en} t={t} scene={scene} />)}
          <p className="px-1 text-xs leading-6 text-slate-400">این بخش را هوش مصنوعی از روی صدای صحنه نوشته و ممکن است گاهی اشتباه کند.</p>
        </>
      ) : <p className="px-1 text-sm leading-7 text-slate-400">وقتی متن صحنه آماده شد، نکته‌های خود دیالوگ‌ها هم اینجا می‌آیند.</p>}
    </div>
  )
}

function Tip({ t, scene }: { t: SceneTip; scene: Scene }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <p dir="ltr" className="en text-left text-lg font-bold">{t.en}</p>
      <p className="mt-0.5 text-mint-soft">{t.fa}</p>
      <p className="mt-2 text-sm leading-7 text-slate-300">{t.tip}</p>
      {t.ex && (
        <div className="mt-3 flex items-center gap-2 border-t border-white/8 pt-3">
          <SaveBtn front={t.en} back={t.fa} example={t.ex} source={scene.film.name} scene />
          <IconBtn label={`شنیدن مثال ${t.en}`} onClick={() => void speak(t.ex)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
          <p dir="ltr" className="en min-w-0 flex-1 text-left text-sm leading-6 text-slate-300">{t.ex}</p>
        </div>
      )}
    </div>
  )
}
