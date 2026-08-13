import { db } from '../../../lib/db';
import { updateVerificationStatus } from '../../actions';

export const dynamic = 'force-dynamic';

export async function VerificationPanel() {
  const pendingUsers = await db.user.findMany({
    where: { status: 'PENDING' },
    include: { profile: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Queue</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">Pending verifications</h2>
        </div>
      </div>

      <div className="mb-6 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
        Approve or reject submissions from this screen. A small confirmation message will appear after each action.
      </div>

      {pendingUsers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
          🎉 No pending alumni verifications at the moment.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <ul className="divide-y divide-slate-200 bg-white">
            {pendingUsers.map((user) => (
              <li key={user.id} className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {user.profile?.firstName} {user.profile?.lastName}
                  </h3>
                  <p className="text-sm text-slate-500">{user.email}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="rounded-full bg-sky-100 px-2.5 py-1 font-medium text-sky-800">
                      Class of {user.profile?.graduationYear}
                    </span>
                    <span>{user.profile?.degree || 'Degree not set'} in {user.profile?.major || 'Undeclared major'}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <form
                    action={async () => {
                      'use server';
                      await updateVerificationStatus(user.id, 'VERIFIED');
                    }}
                  >
                    <button
                      type="submit"
                      className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                  </form>

                  <form
                    action={async () => {
                      'use server';
                      await updateVerificationStatus(user.id, 'REJECTED');
                    }}
                  >
                    <button
                      type="submit"
                      className="rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                    >
                      Reject
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default async function AdminVerificationsPage() {
  return <VerificationPanel />;
}
