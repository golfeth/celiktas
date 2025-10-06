require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const email = process.argv[2];
const newRole = process.argv[3];

if (!email || !newRole) {
  console.log('\n❌ Kullanım hatası!\n');
  console.log('Kullanım: node scripts/change-user-role.js <email> <role>\n');
  console.log('Örnek: node scripts/change-user-role.js user@example.com admin\n');
  console.log('Geçerli roller:');
  console.log('  - admin      (Tam yetki)');
  console.log('  - warehouse  (Ürün ve stok yönetimi)');
  console.log('  - reception  (Müşteri yönetimi)\n');
  process.exit(1);
}

if (!['admin', 'warehouse', 'reception'].includes(newRole)) {
  console.log('\n❌ Geçersiz rol!\n');
  console.log('Geçerli roller: admin, warehouse, reception\n');
  process.exit(1);
}

async function changeRole() {
  console.log(`\n🔄 ${email} kullanıcısının rolü "${newRole}" olarak değiştiriliyor...\n`);

  try {
    // Kullanıcıyı bul
    const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (listError) {
      console.log(`❌ Kullanıcı listesi alınamadı: ${listError.message}`);
      process.exit(1);
    }

    const user = users.users.find(u => u.email === email);

    if (!user) {
      console.log(`❌ "${email}" bulunamadı\n`);
      console.log('Mevcut kullanıcılar:');
      users.users.forEach(u => {
        const role = u.user_metadata?.role || 'rol yok';
        console.log(`  - ${u.email} (${role})`);
      });
      console.log('');
      process.exit(1);
    }

    const oldRole = user.user_metadata?.role || 'rol yok';
    
    // Rolü değiştir
    const { error } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
      user_metadata: { role: newRole }
    });

    if (error) {
      console.log(`❌ Hata: ${error.message}\n`);
      process.exit(1);
    }

    console.log('✅ Başarılı!\n');
    console.log(`📧 Email: ${email}`);
    console.log(`👤 Eski rol: ${oldRole}`);
    console.log(`👤 Yeni rol: ${newRole}\n`);

  } catch (err) {
    console.log(`❌ Beklenmeyen hata: ${err.message}\n`);
    process.exit(1);
  }

  process.exit(0);
}

changeRole();
