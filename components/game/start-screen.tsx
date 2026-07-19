/* Legacy start screen markup retained below while the updated component is appended.
"use client";

import { ArrowRight, BookMarked, CircleDashed, FileClock } from "lucide-react";
import { Button } from "@/components/ui/button";

export function StartScreen({ onStart }: { onStart: () => void }) {
  return <main className="paper-field flex min-h-screen items-center justify-center bg-[#2a2a26] px-4 py-10 text-[#eee7d8] sm:px-6"><div className="absolute inset-0 opacity-35 [background:radial-gradient(circle_at_50%_0%,rgba(227,216,195,.22),transparent_35rem)]" /><div className="relative w-full max-w-4xl border-y border-[#b5a58e]/55 bg-[#32322d]/93 px-5 py-6 shadow-[0_20px_80px_rgba(0,0,0,.38)] sm:px-10 sm:py-9"><div className="start-sheet border border-[#b5a58e]/30 p-6 sm:p-12"><div className="flex items-center justify-between gap-4 archive-kicker text-[#b7a88f]"><span>ORAN MUNICIPAL HEALTH OFFICE</span><span>FILE 01 / DRAFT</span></div><div className="my-6 print-rule-heavy bg-[#b5a58e]/40" /><div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start"><div className="max-w-2xl"><p className="archive-kicker text-[#c18473]">一份还来得及写下的记录</p><h1 className="serif-display mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.05em] text-[#f0e7d6] sm:text-6xl">《奥兰纪事：<br /><span className="text-[#c18473]">封城前夜</span>》</h1><p className="mt-7 max-w-xl text-sm leading-8 text-[#c8bdaa] sm:text-base">4月16日，奥兰市仍在照常运转，而一些没有名字的异常已经先一步抵达。你是卫生处的临时调查与联络官：负责核对事实、提交建议、协调一项紧急行动，但没有替城市做最终命令的权力。你将在五幕、50个叙事子幕中决定什么被看见、谁先得到回应。</p><div className="mt-6 grid gap-2 border-l-2 border-[#c18473] pl-4 text-xs leading-6 text-[#b9ad99] sm:grid-cols-3 sm:border-l-0 sm:border-t-2 sm:pl-0 sm:pt-3"><div><span className="block text-[#c18473]">你可以</span>记录 · 核对 · 提交 · 协调</div><div><span className="block text-[#c18473]">你不能</span>诊断 · 命令 · 保证结果</div><div><span className="block text-[#c18473]">你要承担</span>每次选择留下的代价</div></div></div><div className="red-stamp h-[86px] w-[112px] shrink-0 self-end text-center text-[10px] sm:self-start">ORAN<br />PUBLIC<br />RECORD</div></div><div className="my-8 newspaper-rule bg-[#b5a58e]/35" /><div className="grid gap-4 text-xs text-[#b9ad99] sm:grid-cols-3"><div className="flex items-center gap-2"><BookMarked size={15} className="text-[#c18473]" />原创改写叙事</div><div className="flex items-center gap-2"><CircleDashed size={15} className="text-[#c18473]" />约 90—120 分钟</div><div className="flex items-center gap-2"><FileClock size={15} className="text-[#c18473]" />选择痕迹与章节回溯</div></div><div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center"><Button size="lg" onClick={onStart}>开始纪事 <ArrowRight size={17} /></Button><p className="typewriter text-[10px] leading-5 tracking-[0.08em] text-[#8e8373]">建议在安静的地方阅读。<br />没有正确答案，只有留下的记录。</p></div></div><div className="mt-5 flex justify-between archive-kicker text-[#827665]"><span>PUBLIC RECORD / ORIGINAL NARRATIVE</span><span>ORAN / FIVE PARTS</span></div></div></main>;
}
*/

"use client";

import { ArrowRight, BookMarked, CircleDashed, FileClock, Settings2 } from "lucide-react";
import { useState } from "react";
import { AiModelConfigDialog } from "@/components/game/ai-model-config-dialog";
import { Button } from "@/components/ui/button";

const COPY = {
  kicker: "\u4e00\u4efd\u8fd8\u6765\u5f97\u53ca\u5199\u4e0b\u7684\u8bb0\u5f55",
  titleLead: "\u300a\u5965\u5170\u7eaa\u4e8b\uff1a",
  titleAccent: "\u5c01\u57ce\u524d\u591c",
  description: "4 \u6708 6 \u65e5\uff0c\u5965\u5170\u5e02\u4ecd\u5728\u7167\u5e38\u8fd0\u8f6c\uff0c\u800c\u4e00\u4e9b\u6ca1\u6709\u540d\u5b57\u7684\u5f02\u5e38\u5df2\u7ecf\u5148\u4e00\u6b65\u62b5\u8fbe\u3002\u4f60\u662f\u536b\u751f\u5904\u7684\u4e34\u65f6\u8c03\u67e5\u4e0e\u8054\u7edc\u5b98\uff1a\u8d1f\u8d23\u6838\u5bf9\u4e8b\u5b9e\u3001\u63d0\u4ea4\u5efa\u8bae\u3001\u534f\u8c03\u4e00\u9879\u7d27\u6025\u884c\u52a8\uff0c\u4f46\u6ca1\u6709\u66ff\u57ce\u5e02\u505a\u6700\u7ec8\u547d\u4ee4\u7684\u6743\u529b\u3002\u4f60\u5c06\u5728\u4e94\u5e55\u300130 \u4e2a\u53d9\u4e8b\u5b50\u5e55\u4e2d\u51b3\u5b9a\u4ec0\u4e48\u88ab\u770b\u89c1\u3001\u8c01\u5148\u5f97\u5230\u56de\u5e94\u3002",
  canDo: "\u4f60\u53ef\u4ee5",
  canDoDetail: "\u8bb0\u5f55 \u00b7 \u6838\u5bf9 \u00b7 \u63d0\u4ea4 \u00b7 \u534f\u8c03",
  cannotDo: "\u4f60\u4e0d\u80fd",
  cannotDoDetail: "\u8bca\u65ad \u00b7 \u547d\u4ee4 \u00b7 \u4fdd\u8bc1\u7ed3\u679c",
  responsibility: "\u4f60\u8981\u627f\u62c5",
  responsibilityDetail: "\u6bcf\u6b21\u9009\u62e9\u7559\u4e0b\u7684\u4ee3\u4ef7",
  original: "\u539f\u521b\u6539\u5199\u53d9\u4e8b",
  duration: "\u7ea6 90\u2013120 \u5206\u949f",
  trace: "\u9009\u62e9\u75d5\u8ff9\u4e0e\u7ae0\u8282\u56de\u6eaf",
  start: "\u5f00\u59cb\u7eaa\u4e8b",
  reading: "\u5efa\u8bae\u5728\u5b89\u9759\u7684\u5730\u65b9\u9605\u8bfb\u3002",
  noAnswer: "\u6ca1\u6709\u6b63\u786e\u7b54\u6848\uff0c\u53ea\u6709\u7559\u4e0b\u7684\u8bb0\u5f55\u3002",
  config: "\u6a21\u578b API \u914d\u7f6e",
  configHint: "\u8fde\u63a5\u4f60\u81ea\u5df1\u7684\u672c\u5730\u6216\u4e91\u7aef OpenAI \u517c\u5bb9\u6a21\u578b\u3002",
} as const;

export function StartScreen({ onStart }: { onStart: () => void }) {
  const [configOpen, setConfigOpen] = useState(false);

  return <main className="paper-field flex min-h-screen items-center justify-center bg-[#2a2a26] px-4 py-10 text-[#eee7d8] sm:px-6">
    <div className="absolute inset-0 opacity-35 [background:radial-gradient(circle_at_50%_0%,rgba(227,216,195,.22),transparent_35rem)]" />
    <div className="relative w-full max-w-4xl border-y border-[#b5a58e]/55 bg-[#32322d]/93 px-5 py-6 shadow-[0_20px_80px_rgba(0,0,0,.38)] sm:px-10 sm:py-9">
      <div className="start-sheet border border-[#b5a58e]/30 p-6 sm:p-12">
        <div className="flex items-center justify-between gap-4 archive-kicker text-[#b7a88f]">
          <span>ORAN MUNICIPAL HEALTH OFFICE</span>
          <span>FILE 01 / DRAFT</span>
        </div>
        <div className="my-6 print-rule-heavy bg-[#b5a58e]/40" />
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          <div className="max-w-2xl">
            <p className="archive-kicker text-[#c18473]">{COPY.kicker}</p>
            <h1 className="serif-display mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.05em] text-[#f0e7d6] sm:text-6xl">{COPY.titleLead}<br /><span className="text-[#c18473]">{COPY.titleAccent}</span>{"\u300b"}</h1>
            <p className="mt-7 max-w-xl text-sm leading-8 text-[#c8bdaa] sm:text-base">{COPY.description}</p>
            <div className="mt-6 grid gap-2 border-l-2 border-[#c18473] pl-4 text-xs leading-6 text-[#b9ad99] sm:grid-cols-3 sm:border-l-0 sm:border-t-2 sm:pl-0 sm:pt-3">
              <div><span className="block text-[#c18473]">{COPY.canDo}</span>{COPY.canDoDetail}</div>
              <div><span className="block text-[#c18473]">{COPY.cannotDo}</span>{COPY.cannotDoDetail}</div>
              <div><span className="block text-[#c18473]">{COPY.responsibility}</span>{COPY.responsibilityDetail}</div>
            </div>
          </div>
          <div className="red-stamp h-[86px] w-[112px] shrink-0 self-end text-center text-[10px] sm:self-start">ORAN<br />PUBLIC<br />RECORD</div>
        </div>
        <div className="my-8 newspaper-rule bg-[#b5a58e]/35" />
        <div className="grid gap-4 text-xs text-[#b9ad99] sm:grid-cols-3">
          <div className="flex items-center gap-2"><BookMarked size={15} className="text-[#c18473]" />{COPY.original}</div>
          <div className="flex items-center gap-2"><CircleDashed size={15} className="text-[#c18473]" />{COPY.duration}</div>
          <div className="flex items-center gap-2"><FileClock size={15} className="text-[#c18473]" />{COPY.trace}</div>
        </div>
        <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Button size="lg" onClick={onStart}>{COPY.start}<ArrowRight size={17} /></Button>
          <p className="typewriter text-[10px] leading-5 tracking-[0.08em] text-[#8e8373]">{COPY.reading}<br />{COPY.noAnswer}</p>
        </div>
        <div className="mt-7 border-t border-[#b5a58e]/25 pt-5">
          <Button variant="outline" size="sm" onClick={() => setConfigOpen(true)}><Settings2 size={15} />{COPY.config}</Button>
          <p className="mt-2 text-xs leading-5 text-[#8e8373]">{COPY.configHint}</p>
        </div>
      </div>
      <div className="mt-5 flex justify-between archive-kicker text-[#827665]">
        <span>PUBLIC RECORD / ORIGINAL NARRATIVE</span>
        <span>ORAN / FIVE PARTS</span>
      </div>
    </div>
    <AiModelConfigDialog open={configOpen} onClose={() => setConfigOpen(false)} />
  </main>;
}
