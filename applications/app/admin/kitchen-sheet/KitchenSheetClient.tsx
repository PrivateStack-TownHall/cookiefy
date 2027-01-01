'use client'

import React, { useState, useMemo, useCallback, memo } from 'react'
import { formatBatchDateLong } from '@/shared/format'

interface VariantSummary {
  variantId: string
  productName: string
  size: string
  quantity: number
}

interface BatchData {
  id: string
  batchDate: string
  notes: string | null
  maxCapacityUnit: number
  bookedUnitCount: number
  unpaidOrdersCount: number
  summary: VariantSummary[]
}

const KitchenSheetClient = memo(function KitchenSheetClient({ batches }: { batches: BatchData[] }) {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || '')

  const currentBatch = useMemo(() => {
    return batches.find((b) => b.id === selectedBatchId) || batches[0]
  }, [batches, selectedBatchId])

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  const totalToples = useMemo(() => {
    if (!currentBatch) return 0
    return currentBatch.summary.reduce((sum, item) => sum + item.quantity, 0)
  }, [currentBatch])

  if (!currentBatch) {
    return (
      <div className="p-8 text-center bg-[#fff1eb] rounded-md border border-[#ffeae0]">
        <p className="text-sm text-[#51443c]">Belum ada jadwal batch aktif untuk lembar produksi dapur.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Batch Selector Bar & Print Button (rounded-md) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-[#fff1eb] rounded-md border border-[#ffeae0] print:hidden">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-[#51443c]">Pilih Batch Produksi:</label>
          <select
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            className="bg-white px-3 py-2 rounded border border-[#ffeae0] text-xs font-bold text-[#2e1505]"
          >
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {formatBatchDateLong(b.batchDate)} — ({b.notes || 'Batch Reguler'})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 bg-[#6f4627] text-white px-4 py-2 rounded-md text-xs font-bold hover:bg-[#8b5e3c] transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">print</span>
          <span>Cetak Lembar Dapur</span>
        </button>
      </div>

      {/* The Printable Baking Sheet Card (rounded-md) */}
      <div className="bg-white p-8 rounded-md border border-[#ffeae0] shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
        {/* Document Header */}
        <div className="flex justify-between items-start border-b border-[#ffeae0] pb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#2e1505]">
              Kitchen Baking & Fulfillment Sheet
            </h2>
            <p className="text-xs text-[#83746b] mt-0.5">Cookiefy Central Kitchen Production Order</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-[#6f4627] block">
              Tanggal Produksi / Kirim:
            </span>
            <span className="text-base font-extrabold text-[#2e1505]">
              {formatBatchDateLong(currentBatch.batchDate)}
            </span>
            <p className="text-[11px] text-[#83746b]">{currentBatch.notes || 'Batch Reguler'}</p>
          </div>
        </div>

        {/* Summary Metric (rounded-md) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-[#fff1eb] rounded-md text-xs">
          <div>
            <span className="text-[#83746b] block">Total Target Produksi:</span>
            <span className="text-xl font-extrabold text-[#6f4627]">{totalToples} Toples</span>
          </div>
          <div>
            <span className="text-[#83746b] block">Kapasitas Maksimal Batch:</span>
            <span className="text-xl font-extrabold text-[#2e1505]">{currentBatch.maxCapacityUnit} Toples</span>
          </div>
          <div>
            <span className="text-[#83746b] block">Slot Terpesan:</span>
            <span className="text-xl font-extrabold text-[#166534]">{currentBatch.bookedUnitCount} Toples</span>
          </div>
        </div>

        {currentBatch.unpaidOrdersCount > 0 && (
          <p className="text-xs font-semibold text-[#92400e] bg-[#fef3c7] border border-[#fde68a] px-3 py-2 rounded-md">
            Catatan: {currentBatch.unpaidOrdersCount} pesanan pada batch ini masih berstatus menunggu pembayaran (PENDING PAYMENT).
          </p>
        )}

        {/* Production Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-[#ffeae0] rounded-md overflow-hidden">
            <thead className="bg-[#fff1eb] text-[#6f4627]">
              <tr>
                <th className="p-3 font-bold">No.</th>
                <th className="p-3 font-bold">Nama Produk Kue Kering</th>
                <th className="p-3 font-bold">Varian Kemasan</th>
                <th className="p-3 font-bold text-center">Jumlah Toples</th>
                <th className="p-3 font-bold text-center">Checklist Dapur (Baking)</th>
                <th className="p-3 font-bold text-center">Checklist Packing & Segel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffeae0]">
              {currentBatch.summary.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-[#83746b]">
                    Belum ada toples yang dipesan untuk batch ini.
                  </td>
                </tr>
              ) : (
                currentBatch.summary.map((item, idx) => (
                  <tr key={item.variantId} className="hover:bg-[#fff8f6]">
                    <td className="p-3 font-bold text-[#83746b]">{idx + 1}</td>
                    <td className="p-3 font-extrabold text-[#2e1505]">{item.productName}</td>
                    <td className="p-3 text-[#51443c]">
                      <span className="bg-[#fff1eb] px-2 py-0.5 rounded-md font-semibold border border-[#ffeae0]">
                        {item.size}
                      </span>
                    </td>
                    <td className="p-3 font-extrabold text-center text-sm text-[#6f4627]">
                      {item.quantity}
                    </td>
                    <td className="p-3 text-center">
                      <div className="w-5 h-5 mx-auto border-2 border-[#d5c3b8] rounded" />
                    </td>
                    <td className="p-3 text-center">
                      <div className="w-5 h-5 mx-auto border-2 border-[#d5c3b8] rounded" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Chef Signoff notes */}
        <div className="pt-8 grid grid-cols-2 gap-8 text-xs text-[#51443c] border-t border-[#ffeae0]">
          <div>
            <p className="font-bold mb-10">Tanda Tangan Head Baker / Chef:</p>
            <p className="border-t border-[#d5c3b8] pt-1 w-48 text-[11px] text-[#83746b]">
              ( .................................................. )
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold mb-10">Tanda Tangan Quality Control & Packing:</p>
            <p className="border-t border-[#d5c3b8] pt-1 w-48 ml-auto text-[11px] text-[#83746b]">
              ( .................................................. )
            </p>
          </div>
        </div>
      </div>
    </div>
  )
})

export default KitchenSheetClient
