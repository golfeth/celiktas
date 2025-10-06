# Supabase Edge Functions Deployment Guide

## Önkoşullar

1. **Supabase CLI Kurulumu**
   ```bash
   brew install supabase/tap/supabase
   ```

2. **Supabase'e Giriş Yapın**
   ```bash
   supabase login
   ```

## Edge Functions'ları Deploy Etme

### Development Ortamı İçin

1. **Development Supabase Project'e Bağlanın**
   ```bash
   supabase link --project-ref wwhyrrcjrdcjgbyujgjg
   ```

2. **Tüm Functions'ları Deploy Edin**
   ```bash
   supabase functions deploy admin-get-users
   supabase functions deploy admin-create-user
   supabase functions deploy admin-update-user-role
   supabase functions deploy admin-delete-user
   ```

### Production Ortamı İçin

1. **Production Supabase Project'e Bağlanın**
   ```bash
   supabase link --project-ref wfapschtpremfjtqebmz
   ```

2. **Tüm Functions'ları Deploy Edin**
   ```bash
   supabase functions deploy admin-get-users
   supabase functions deploy admin-create-user
   supabase functions deploy admin-update-user-role
   supabase functions deploy admin-delete-user
   ```

## Environment Variables

Edge Functions otomatik olarak şu environment variables'ları kullanır:
- `SUPABASE_URL` - Otomatik olarak set edilir
- `SUPABASE_SERVICE_ROLE_KEY` - Otomatik olarak set edilir

## Test Etme

Deploy edildikten sonra, frontend'den Settings sayfasına gidip kullanıcı işlemlerini test edin:

1. **Kullanıcı Listesi**: Sayfayı açtığınızda tüm kullanıcılar görünmeli
2. **Kullanıcı Ekleme**: "Yeni Kullanıcı Ekle" butonuna tıklayıp yeni kullanıcı ekleyin
3. **Rol Değiştirme**: Dropdown'dan rol değiştirin
4. **Kullanıcı Silme**: Çöp kutusu ikonuna tıklayıp kullanıcıyı silin

## Hata Ayıklama

Edge Functions loglarını görmek için:
```bash
supabase functions serve admin-get-users
```

## Deployed Functions URL'leri

Functions şu URL'lerden erişilebilir:

**Development:**
- https://wwhyrrcjrdcjgbyujgjg.supabase.co/functions/v1/admin-get-users
- https://wwhyrrcjrdcjgbyujgjg.supabase.co/functions/v1/admin-create-user
- https://wwhyrrcjrdcjgbyujgjg.supabase.co/functions/v1/admin-update-user-role
- https://wwhyrrcjrdcjgbyujgjg.supabase.co/functions/v1/admin-delete-user

**Production:**
- https://wfapschtpremfjtqebmz.supabase.co/functions/v1/admin-get-users
- https://wfapschtpremfjtqebmz.supabase.co/functions/v1/admin-create-user
- https://wfapschtpremfjtqebmz.supabase.co/functions/v1/admin-update-user-role
- https://wfapschtpremfjtqebmz.supabase.co/functions/v1/admin-delete-user

## Notlar

- Edge Functions production'da otomatik olarak HTTPS ile güvenli şekilde çalışır
- CORS ayarları tüm domainler için açık (production'da kısıtlayabilirsiniz)
- Sadece admin rolüne sahip kullanıcılar bu fonksiyonları çağırabilir
- Backend server'a artık ihtiyaç yok - tüm işlemler Supabase üzerinden yapılıyor
