#!/bin/bash

# PostgreSQL veritabanı restore script'i

BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
  echo "❌ Kullanım: ./restore-db.sh <backup_file.sql>"
  echo ""
  echo "Mevcut backup'lar:"
  ls -lh /tmp/db_backup_*.sql 2>/dev/null || echo "Backup bulunamadı"
  exit 1
fi

if [ ! -f "$BACKUP_FILE" ]; then
  echo "❌ Backup dosyası bulunamadı: $BACKUP_FILE"
  exit 1
fi

echo "⚠️  UYARI: Bu işlem mevcut veritabanını tamamen silecek ve backup'tan restore edecek!"
read -p "Devam etmek istediğinize emin misiniz? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
  echo "İşlem iptal edildi."
  exit 0
fi

echo "🔄 Veritabanı restore ediliyor..."

# Mevcut veritabanını yedekle
echo "📦 Mevcut veritabanı yedekleniyor..."
docker exec noname-db pg_dump -U noname noname_db > /tmp/db_backup_before_restore_$(date +%Y%m%d_%H%M%S).sql

# Veritabanını temizle ve restore et
echo "🗑️  Veritabanı temizleniyor..."
docker exec -i noname-db psql -U noname -d noname_db <<EOF
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO noname;
GRANT ALL ON SCHEMA public TO public;
EOF

echo "📥 Backup restore ediliyor..."
docker exec -i noname-db psql -U noname noname_db < "$BACKUP_FILE"

echo "✅ Restore tamamlandı!"
echo "📊 Veritabanı durumunu kontrol etmek için:"
echo "   node -e \"const {PrismaClient} = require('@prisma/client'); const p = new PrismaClient(); p.user.count().then(c => console.log('Kullanıcılar:', c)).finally(() => p.\$disconnect())\""
