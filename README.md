# Crydera Merchant

Личный кабинет продавца для крипто-платёжного шлюза Crydera.

## Запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
npm run preview
```

## Docker

```bash
docker build -t crydera-merchant .
docker run --rm -p 8080:80 crydera-merchant
```
