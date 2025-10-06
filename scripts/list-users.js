require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function listUsers() {
  console.log('\n👥 Sistemdeki kullanıcılar:\n');

  try {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers();
    
    if (error) {
      console.log(`❌ Hata: ${error.message}\n`);
      process.exit(1);
    }

    if (data.users.length === 0) {
      console.log('Henüz hiç kullanıcı yok.\n');
      console.log('İlk kullanıcıyı oluşturmak için:');
      console.log('  node scripts/create-first-admin.js\n');
      process.exit(0);
    }

    // Tabloyu oluştur
    console.log('┌────────────────────────────────────┬─────────────┬────────────────────────┐');
    console.log('│ Email                              │ Rol         │ Oluşturma Tarihi       │');
    console.log('├────────────────────────────────────┼─────────────┼────────────────────────┤');

    data.users.forEach(user => {
      const email = user.email.padEnd(34);
      const role = (user.user_metadata?.role || 'yok').padEnd(11);
      const date = new Date(user.created_at).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).padEnd(22);
      
      console.log(`│ ${email} │ ${role} │ ${date} │`);
    });

    console.log('└────────────────────────────────────┴─────────────┴────────────────────────┘');
    console.log(`\nToplam: ${data.users.length} kullanıcı\n`);

    // Rol dağılımı
    const roleCount = {};
    data.users.forEach(user => {
      const role = user.user_metadata?.role || 'yok';
      roleCount[role] = (roleCount[role] || 0) + 1;
    });

    console.log('Rol Dağılımı:');
    Object.entries(roleCount).forEach(([role, count]) => {
      console.log(`  ${role}: ${count}`);
    });
    console.log('');

  } catch (err) {
    console.log(`❌ Beklenmeyen hata: ${err.message}\n`);
    process.exit(1);
  }

  process.exit(0);
}

listUsers();
