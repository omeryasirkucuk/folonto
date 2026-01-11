#!/bin/bash

# PostgreSQL backup kontrolü ve kurtarma script'i

echo "🔍 PostgreSQL Backup Kontrolü"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Docker volume'ları kontrol et
echo "📦 Docker Volume'ları:"
docker volume ls | grep postgres

echo ""
echo "💾 Mevcut Backup'lar:"
ls -lh /tmp/db_backup_*.sql 2>/dev/null || echo "Backup bulunamadı"

echo ""
echo "📋 PostgreSQL WAL (Write-Ahead Log) Kontrolü:"
echo "WAL dosyaları genellikle /var/lib/postgresql/data/pg_wal dizininde bulunur"
echo "Docker container içinde kontrol etmek için:"
echo "  docker exec noname-db ls -la /var/lib/postgresql/data/pg_wal"

echo ""
echo "🔄 Veri Kurtarma Seçenekleri:"
echo "1. Eğer WAL log'ları varsa, belirli bir noktaya geri dönebilirsiniz"
echo "2. Eğer Docker volume snapshot'ı varsa, eski bir snapshot'ı restore edebilirsiniz"
echo "3. Eğer manuel backup varsa, restore edebilirsiniz"
echo ""
echo "⚠️  ÖNEMLİ: Veri kurtarma işleminden önce mevcut veritabanının yedeğini alın!"
