FROM python:3.14

WORKDIR /app

COPY ./requirements.txt .
COPY ./entrypoint.sh /usr/local/bin/entrypoint.sh

RUN pip install -r ./requirements.txt

ENTRYPOINT ["sh", "/usr/local/bin/entrypoint.sh"]

CMD ["fastapi", "dev", "main.py", "--host", "0.0.0.0", "--port", "8000"]