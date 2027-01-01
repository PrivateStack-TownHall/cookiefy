'use client'

import React, { useState, useCallback, memo } from 'react'
import { createBatch, toggleBatchStatus } from '@/app/actions/adminBatch'
import { formatBatchDate } from '@/shared/format'

interface Batch {
  id: string
  batchDate: string
  maxCapacityUnit: number
  bookedUnitCount: number
  isOpen: boolean
  notes: string | null
}

const BatchManagerClient = memo(function BatchManagerClient({ batches }: { batches: Batch[] }) {
  const [loading, setLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleToggle = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await toggleBatchStatus(id)
      if (!res.success) {
        setError(res.error || 'Gagal mengubah status batch.')
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat mengubah status batch.')
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-md bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold border border-[#ba1a1a]/20">
          {error}
        </div>
      )}

      <div className="flex justify-between items-center">
        <p className="text-xs text-[#51443c]">
          Total {batches.length} jadwal batch tercatat dalam sistem.
        </p>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 bg-[#6f4627] text-white px-4 py-2 rounded-md text-xs font-bold hover:bg-[#8b5e3c] transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">
            {showAddForm ? 'close' : 'add'}
          </span>
          <span>{showAddForm ? 'Tutup Form' : 'Tambah Batch Baru'}</span>
        </button>
      </div>

      {/* Add New Batch Form (rounded-md) */}
      {showAddForm && (
        <form
          action={async (formData) => {
            setLoading(true)
            setError(null)
            try {
              const res = await createBatch(formData)
              if (res.success) {
                setShowAddForm(false)
              } else {
                setError(res.error || 'Gagal membuat jadwal batch.')
              }
            } catch {
              setError('Terjadi kesalahan jaringan saat membuat batch.')
            } finally {
              setLoading(false)
            }
          }}
          className="p-6 bg-white rounded-md border border-[#ffeae0] shadow-sm space-y-4"
        >
          <h3 className="font-extrabold text-sm text-[#2e1505]">
            Buat Jadwal Batch Pengiriman Baru
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[#51443c] block mb-1">
                Tanggal Batch Panggang/Kirim *
              </label>
              <input
                type="datetime-local"
                name="batchDate"
                required
                className="w-full bg-[#fff8f6] p-2.5 rounded border border-[#ffeae0] text-xs text-[#2e1505]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#51443c] block mb-1">
                Maksimum Kuota Toples *
              </label>
              <input
                type="number"
                name="maxCapacity"
                min={1}
                step={1}
                defaultValue={80}
                required
                className="w-full bg-[#fff8f6] p-2.5 rounded border border-[#ffeae0] text-xs text-[#2e1505]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#51443c] block mb-1">
                Catatan Batch
              </label>
              <input
                type="text"
                name="notes"
                placeholder="Contoh: Batch Lebaran Minggu #1"
                className="w-full bg-[#fff8f6] p-2.5 rounded border border-[#ffeae0] text-xs text-[#2e1505]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-[#6f4627] text-white px-6 py-2.5 rounded-md text-xs font-bold hover:bg-[#8b5e3c] transition-all disabled:opacity-50"
          >
            {loading ? 'Menyimpan...' : 'Simpan Batch'}
          </button>
        </form>
      )}

      {/* Batches Table (rounded-md) */}
      <div className="bg-[#fff1eb] rounded-md border border-[#ffeae0] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#ffeae0] text-[#6f4627]">
            <tr>
              <th className="p-3.5 font-bold">Tanggal Batch</th>
              <th className="p-3.5 font-bold">Catatan</th>
              <th className="p-3.5 font-bold text-center">Kuota Terpesan</th>
              <th className="p-3.5 font-bold text-center">Sisa Slot</th>
              <th className="p-3.5 font-bold text-center">Status</th>
              <th className="p-3.5 font-bold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ffeae0]">
            {batches.map((b) => {
              const remaining = Math.max(0, b.maxCapacityUnit - b.bookedUnitCount)
              return (
                <tr key={b.id} className="hover:bg-white/60">
                  <td className="p-3.5 font-bold text-[#2e1505]">
                    {formatBatchDate(b.batchDate)}
                  </td>
                  <td className="p-3.5 text-[#51443c]">{b.notes || '-'}</td>
                  <td className="p-3.5 text-center font-bold text-[#2e1505]">
                    {b.bookedUnitCount} / {b.maxCapacityUnit}
                  </td>
                  <td className="p-3.5 text-center font-extrabold text-[#764137]">
                    {remaining} Toples
                  </td>
                  <td className="p-3.5 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        b.isOpen
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : 'bg-[#fee2e2] text-[#991b1b]'
                      }`}
                    >
                      {b.isOpen ? 'Buka (Open)' : 'Ditutup (Closed)'}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleToggle(b.id)}
                      className="px-3 py-1 rounded-md text-[11px] font-bold bg-white border border-[#ffeae0] hover:bg-[#ffeae0] transition-colors"
                    >
                      {b.isOpen ? 'Tutup Batch' : 'Buka Batch'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
})

export default BatchManagerClient
