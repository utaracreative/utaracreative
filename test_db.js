const mongoose = require('mongoose');
(async () => {
  const dToday = new Date(new Date().getTime() + (8 * 60 * 60 * 1000));
  const yyyy = dToday.getFullYear();
  const mm = String(dToday.getMonth() + 1).padStart(2, '0');
  const dd = String(dToday.getDate()).padStart(2, '0');
  const startDate = new Date(`${yyyy}-${mm}-${dd}T00:00:00.000+08:00`);
  console.log("From mode=today calculation:");
  console.log("yyyy-mm-dd", `${yyyy}-${mm}-${dd}`);
  console.log("startDate", startDate);

  const todayStr = dToday.toISOString().split('T')[0];
  const startOfToday = new Date(`${todayStr}T00:00:00.000+08:00`);
  console.log("From startOfToday calculation:");
  console.log("todayStr", todayStr);
  console.log("startOfToday", startOfToday);
})();
