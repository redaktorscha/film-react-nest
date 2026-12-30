FROM nginx:1.28-alpine
COPY *.conf /etc/nginx/films/
COPY start.sh /start.sh
ENTRYPOINT ["sh", "/start.sh"]
