require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createFirstAdmin() {
  console.log('🚀 İlk admin kullanıcısı oluşturuluyor...\n');

  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const prompt = (question) => new Promise((resolve) => {
    readline.question(question, resolve);
  });

  try {
    const email = await prompt('Admin Email: ');
    const password = await prompt('Admin Şifre (min 8 karakter): ');
    
    console.log('\n⏳ Kullanıcı oluşturuluyor...');

    // Admin kullanıcısı oluştur
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: {
        role: 'admin'
      }
    });

    if (error) {
      console.error('❌ Hata:', error.message);
      process.exit(1);
    }

    console.log('\n✅ Admin kullanıcısı başarıyla oluşturuldu!');
    console.log('📧 Email:', data.user.email);
    console.log('🆔 User ID:', data.user.id);
    console.log('👤 Rol: admin');
    console.log('\nŞimdi giriş yapabilirsiniz: http://localhost:3000/login\n');

  } catch (err) {
    console.error('❌ Beklenmeyen hata:', err);
  } finally {
    readline.close();
    process.exit(0);
  }
}

createFirstAdmin();
