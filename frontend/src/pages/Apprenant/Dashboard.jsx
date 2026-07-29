import React from 'react'

export default function DashboardApprenant() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded shadow">Carte 1</div>
        <div className="p-4 bg-white rounded shadow">Carte 2</div>
        <div className="p-4 bg-white rounded shadow">Carte 3</div>
      </div>
    </div>
  )
}
