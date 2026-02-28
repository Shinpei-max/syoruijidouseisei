"use client";

import { useState } from "react";
import { GeneratedDocuments } from "@/types/document";
import ResumePreview from "@/components/ResumePreview";
import CareerSheetPreview from "@/components/CareerSheetPreview";

const SAMPLE_MEMO = `・氏名：山田 太郎（やまだ たろう）
・生年月日：1990年4月15日（33歳）
・性別：男性
・住所：〒150-0001 東京都渋谷区神宮前1-1-1
・電話：03-1234-5678
・携帯：090-1234-5678
・メール：yamada.taro@example.com

・学歴
  2009年3月 ○○高等学校 卒業
  2009年4月 ○○大学 経済学部 入学
  2013年3月 ○○大学 経済学部 卒業

・職歴
  2013年4月 株式会社ABCトレーディング 入社（正社員）
  　- 資本金：5,000万円、従業員数：200名
  　- 食品・飲料の輸入販売業
  　- 主要顧客：スーパー、コンビニチェーン
  　- 対面営業・ルート営業
  　- 担当：既存顧客への提案営業、新規開拓
  　- 実績：2年目に新規契約50件達成、年間売上目標120%達成
  2020年6月 退職

  2020年8月 株式会社XYZテクノロジー 入社（正社員）
  　- 資本金：1億円、従業員数：500名
  　- IT製品・ソフトウェアの販売
  　- 主要顧客：中小企業
  　- インサイドセールス
  　- 担当：SaaS製品の法人向け営業、導入支援
  　- 実績：チームのMVP受賞、解約率を前年比30%削減
  現在在籍中

・資格
  2012年6月 日商簿記検定2級 取得
  2015年3月 TOEIC 750点
  2018年9月 ITパスポート 取得

・健康状態：良好
・配偶者：あり
・扶養家族：1名（子供）
・配偶者扶養義務：あり

・自己PR
  7年以上にわたる営業経験を持ち、食品業界からIT業界へのキャリアチェンジを成功させた。
  顧客の課題を丁寧にヒアリングし、最適なソリューションを提案する力が強み。`;

export default function Home() {
  const [memo, setMemo] = useState("");
  const [documents, setDocuments] = useState<GeneratedDocuments | null>(null);
  const [activeTab, setActiveTab] = useState<"resume" | "career">("resume");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState<"resume" | "career" | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!memo.trim()) {
      setError("面談メモを入力してください");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memo }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "生成に失敗しました");
      }
      setDocuments(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "予期しないエラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = async (type: "resume" | "career") => {
    if (!documents) return;
    setIsPdfLoading(type);
    try {
      const data = type === "resume" ? documents.resume : documents.career_sheet;
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, data, photoUrl: type === "resume" ? photoUrl : undefined }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "PDF生成に失敗しました");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = type === "resume" ? "履歴書.pdf" : "職務経歴書.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "PDF生成中にエラーが発生しました");
    } finally {
      setIsPdfLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="max-w-screen-2xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">転職書類自動生成システム</h1>
            <p className="text-xs text-gray-500">面談メモから履歴書・職務経歴書を自動生成</p>
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto p-4 flex gap-4 h-[calc(100vh-73px)]">
        {/* Left Panel - Input */}
        <div className="w-96 flex-shrink-0 flex flex-col gap-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col flex-1 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-700 text-sm">面談メモ</h2>
              <button
                onClick={() => setMemo(SAMPLE_MEMO)}
                className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
              >
                サンプルを入力
              </button>
            </div>

            {/* 写真アップロード */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
              <label className="text-xs font-medium text-gray-600 whitespace-nowrap">証明写真</label>
              <label className="flex items-center gap-2 cursor-pointer">
                {photoUrl ? (
                  <img src={photoUrl} alt="証明写真" className="w-12 h-16 object-cover border border-gray-300 rounded" />
                ) : (
                  <div className="w-12 h-16 border-2 border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                )}
                <div>
                  <span className="text-xs text-blue-500 hover:text-blue-600 block">
                    {photoUrl ? "写真を変更" : "写真を選択"}
                  </span>
                  <span className="text-xs text-gray-400">JPG / PNG</span>
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
              {photoUrl && (
                <button onClick={() => setPhotoUrl(null)} className="text-xs text-red-400 hover:text-red-500 ml-auto">
                  削除
                </button>
              )}
            </div>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="面談メモを箇条書きで入力してください...&#10;&#10;例：&#10;・氏名：山田 太郎&#10;・生年月日：1990年4月15日&#10;・職歴：株式会社〇〇 営業部..."
              className="flex-1 p-4 text-sm text-gray-700 resize-none focus:outline-none placeholder-gray-300 leading-relaxed"
            />
            <div className="px-4 py-3 border-t border-gray-100">
              {error && (
                <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
                  {error}
                </div>
              )}
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    AIが生成中...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    書類を生成する
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {/* Tabs + Download */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 flex items-center justify-between">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab("resume")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "resume"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                履歴書
              </button>
              <button
                onClick={() => setActiveTab("career")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "career"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                職務経歴書
              </button>
            </div>

            {documents && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleDownloadPdf("resume")}
                  disabled={isPdfLoading === "resume"}
                  className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  {isPdfLoading === "resume" ? (
                    <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  )}
                  履歴書PDF
                </button>
                <button
                  onClick={() => handleDownloadPdf("career")}
                  disabled={isPdfLoading === "career"}
                  className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  {isPdfLoading === "career" ? (
                    <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  )}
                  職務経歴書PDF
                </button>
              </div>
            )}
          </div>

          {/* Preview Content */}
          <div className="flex-1 overflow-auto bg-white rounded-xl shadow-sm border border-gray-200">
            {!documents ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <svg className="w-16 h-16 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-sm font-medium">書類プレビュー</p>
                  <p className="text-xs mt-1">左側に面談メモを入力して「生成する」を押してください</p>
                </div>
              </div>
            ) : (
              <div className="p-4">
                {activeTab === "resume" ? (
                  <ResumePreview resume={documents.resume} photoUrl={photoUrl} />
                ) : (
                  <CareerSheetPreview sheet={documents.career_sheet} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
