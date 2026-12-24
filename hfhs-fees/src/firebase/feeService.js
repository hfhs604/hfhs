// ============================================================================
// CONSOLE HELPERS — inspect & clean monthlyBills
// ============================================================================

if (typeof window !== "undefined") {
  // 1. List all distinct months in monthlyBills for a session
  window.__listBillMonths = async (session) => {
    const snap = await getDocs(query(collection(db, COL.monthlyBills), where("session", "==", session)));
    const months = new Set();
    const counts = {};
    snap.forEach((d) => {
      const m = d.data().month || "(missing)";
      months.add(m);
      counts[m] = (counts[m] || 0) + 1;
    });
    console.log("Distinct months:", [...months].sort());
    console.table(counts);
    return { months: [...months].sort(), counts };
  };

  // 2. Inspect one student's bills for a session (e.g. Rishika's ID)
  window.__inspectStudentBills = async (session, studentId) => {
    const snap = await getDocs(query(
      collection(db, COL.monthlyBills),
      where("session", "==", session),
      where("studentId", "==", studentId)
    ));
    const rows = snap.docs
      .map((d) => {
        const b = d.data();
        return {
          id: d.id,
          month: b.month,
          previousDue: b.previousDue || 0,
          tuition: b.tuitionBilled || 0,
          transport: b.transportBilled || 0,
          dev: b.devFeeBilled || 0,
          books: b.booksBilled || 0,
          prevYear: b.previousYearBilled || 0,
          kit: b.kitFeeBilled || 0,
          totalDue: b.totalDue || 0,
          totalPaid: b.totalPaid || 0,
          carriedForward: b.carriedForward || 0,
        };
      })
      .sort((a, b) => String(a.month).localeCompare(String(b.month)));
    console.table(rows);
    return rows;
  };

  // 3. Delete all bills for a specific month + session (e.g. "2027-01")
  window.__deleteBillsForMonth = async (session, month) => {
    const snap = await getDocs(query(
      collection(db, COL.monthlyBills),
      where("session", "==", session),
      where("month", "==", month)
    ));
    if (snap.docs.length === 0) {
      console.log(`No bills found for ${session} ${month}.`);
      return { deleted: 0 };
    }
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    console.log(`Deleted ${snap.docs.length} bill(s) for ${session} ${month}.`);
    return { deleted: snap.docs.length };
  };
}
