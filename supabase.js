
/* =====================================
   REPFIT - SUPABASE CONFIGURATION
===================================== */

(function () {
  'use strict';

  const SUPABASE_URL =
    'https://kriyaurkvabqdtjgshcq.supabase.co';

  const SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_iWDwyzRSdhzQgz3clG1XXw_51Sp8rLf';

  // Pastikan library Supabase sudah dimuat
  if (!window.supabase) {
    console.error(
      'REPFIT: Library Supabase belum berhasil dimuat.'
    );
    return;
  }

  // Cegah inisialisasi berulang
  if (window.supabaseClient) {
    return;
  }

  try {
    // Hubungkan REPFIT ke Supabase
    window.supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true
        }
      }
    );

    console.log(
      '%c REPFIT CONNECTED TO SUPABASE ',
      'background:#16a34a;color:white;padding:6px;'
    );

  } catch (error) {
    console.error(
      'REPFIT: Gagal menghubungkan Supabase.',
      error
    );
  }
})();
