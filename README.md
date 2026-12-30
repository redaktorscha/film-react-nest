# FILM!

- [Деплой приложения](https://film.redaktorscha.nomorepartiessite.ru/)
- [Список фильмов через API](https://api.film.redaktorscha.nomorepartiessite.ru/api/afisha/films)

## Локальный запуск в Docker Compose

Нужны Docker с Compose и свободные порты 80 и 8080. При первом запуске создайте файл настроек в корне проекта.

```sh
cp .env.example .env
```

Замените примеры паролей в `.env`. Оставьте базу и пользователя `prac`, поскольку эти имена используются в SQL. Для логов выберите `LOGGER=dev`, `json` или `tskv`.

```sh
docker compose up -d --build
docker compose ps -a
```

- [Сайт](http://localhost/) и [API](http://localhost/api/afisha/films) доступны через Nginx.
- [pgAdmin](http://localhost:8080/) использует `PGADMIN_DEFAULT_EMAIL` и `PGADMIN_DEFAULT_PASSWORD`. При первом входе выберите Register → Server, задайте имя и укажите на вкладке Connection хост `database`, порт `5432`, базу и пользователя `prac`, пароль из `POSTGRES_PASSWORD`.
- Контейнер frontend копирует сборку в общий том и завершается с кодом 0. Nginx раздаёт SPA и проксирует `/api/` и `/content/` в `backend:3000` по внутренней сети Compose.
- PostgreSQL при создании пустого тома выполняет скрипты из `backend/test` в порядке init, films, schedules. База и настройки pgAdmin сохраняются в отдельных томах при `docker compose down`.

## Сервер и HTTPS

В каталоге `~/films` на сервере храните собственный `.env` с уникальными паролями, двумя доменами и email для Let's Encrypt. Обе A-записи должны указывать на сервер, входящие TCP-порты 80 и 443 должны быть доступны. Для первого запуска из копии проекта выполните команду после принятия условий Let's Encrypt.

```sh
sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

Certbot проверяет оба имени через HTTP-01, сохраняет сертификат в общем томе и проверяет необходимость продления каждые 12 часов. Nginx подхватывает новый сертификат в течение 30 секунд и включает перенаправление HTTP на HTTPS. Путь проверки ACME остаётся доступен по HTTP.

Для доступа к серверному pgAdmin откройте SSH-туннель и перейдите на [localhost:8081](http://localhost:8081/).

```sh
ssh -N -L 8081:127.0.0.1:8080 "$SSH_USER@$SSH_IP"
```

## GitHub Actions

Workflow `images.yml` запускается при push в `main` и `review-3` или вручную. Он собирает четыре образа через Buildx и публикует их в GHCR с тегом SHA коммита. Обе ветки обновляют один сервер. Для деплоя добавьте в GitHub Actions секреты `SSH_IP`, `SSH_USER` и `SSH` (приватный ключ для деплоя). Публичный ключ должен быть в `authorized_keys` пользователя с доступом к Docker через `sudo -n`. Отпечаток ключа сервера закреплён в workflow.

На сервере заранее создайте `~/films/.env`. Workflow передаёт Compose, SQL и скрипт запуска, сохраняя настройки сервера. Для входа в GHCR используется временный `GITHUB_TOKEN`. После автоматического деплоя проверить запущенную версию можно командой ниже.

```sh
cd ~/films
sudo docker compose --env-file .env --env-file .release -f docker-compose.yml -f docker-compose.prod.yml ps -a
```

## Ручная установка без Docker

### MongoDB

Установите MongoDB скачав дистрибутив с официального сайта или с помощью пакетного менеджера вашей ОС. Также можно воспользоваться Docker (см. ветку `feat/docker`.

Выполните скрипт `test/mongodb_initial_stub.js` в консоли `mongo`.

### Бэкенд

Перейдите в папку с исходным кодом бэкенда

`cd backend`

Установите зависимости (точно такие же, как в package-lock.json) помощью команд

`npm ci` или `yarn install --frozen-lockfile`

Создайте `.env` файл из примера `.env.example`, в нём укажите:

* `DATABASE_DRIVER` - тип драйвера СУБД - в нашем случае это `mongodb` 
* `DATABASE_URL` - адрес СУБД MongoDB, например `mongodb://127.0.0.1:27017/practicum`.  

MongoDB должна быть установлена и запущена.

Запустите бэкенд:

`npm start:debug`

Для проверки отправьте тестовый запрос с помощью Postman или `curl`.




