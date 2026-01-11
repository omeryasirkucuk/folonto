#!/bin/bash

# PostgreSQL veritabanı backup script'i

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/db_backup_$TIMESTAMP.sql"

# Backup dizinini oluştur
mkdir -p "$BACKUP_DIR"

echo "📦 Veritabanı backup oluşturuluyor..."
echo "Dosya: $BACKUP_FILE"

docker exec noname-db pg_dump -U noname noname_db > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
  BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
  echo "✅ Backup başarıyla oluşturuldu!"
  echo "📊 Boyut: $BACKUP_SIZE"
  echo "📍 Konum: $BACKUP_FILE"
  
  # Eski backup'ları temizle (30 günden eski)
  echo "🧹 Eski backup'lar temizleniyor (30 günden eski)..."
  find "$BACKUP_DIR" -name "db_backup_*.sql" -mtime +30 -delete
  
  echo ""
  echo "💡 Otomatik backup için cron job ekleyebilirsiniz:"
  echo "   0 2 * * * cd $(pwd) && ./scripts/backup-db.sh"
else
  echo "❌ Backup oluşturulamadı!"
  exit 1
fi
