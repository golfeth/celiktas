require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const testUsers = [
  { email: 'admin@test.com', password: 'TestAdmin123!', role: 'admin' },
  { email: 'warehouse@test.com', password: 'TestWarehouse123!', role: 'warehouse' },
  { email: 'reception@test.com', password: 'TestReception123!', role: 'reception' }
];

async function createTestUsers() {
  console.log('🧪 Test kullanıcıları oluşturuluyor...\n');

  for (const user of testUsers) {
    try {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: { role: user.role }
      });

      if (error) {
        console.log(`❌ ${user.email}: ${error.message}`);
      } else {
        console.log(`✅ ${user.email} (${user.role}) oluşturuldu`);
      }
    } catch (err) {
      console.log(`❌ ${user.email}: ${err.message}`);
    }
  }

  console.log('\n✨ İşlem tamamlandı!\n');
  console.log('Giriş bilgileri:');
  testUsers.forEach(u => {
    console.log(`  ${u.email} / ${u.password} (${u.role})`);
  });
  console.log('');
  
  process.exit(0);
}

createTestUsers();
