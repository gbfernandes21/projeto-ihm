# Gauchão 2027

Portal acadêmico sobre o Campeonato Gaúcho de 2027, com telas de cadastro, login, início, classificação, jogos, clubes, notícias, simulador, central de ajuda e assistente virtual.

> **Atenção:** todos os dados exibidos no site são fictícios e servem apenas para o trabalho acadêmico e para o teste de usabilidade. O projeto não tem backend, banco de dados nem etapa de build.

## Pré-requisitos

Antes de começar, você precisa ter instalado:

- **Git**
- **Docker**
- **Docker Compose** (já incluído no Docker Desktop e no plugin atual do Docker)
- **Acesso à internet** (o site usa Bootstrap 5.3.3 via CDN)

## Como baixar o projeto

No terminal, clone o repositório:

```bash
git clone https://github.com/gbfernandes21/projeto-ihm.git
```

Depois entre na pasta criada:

```bash
cd projeto-ihm
```

## Como rodar

Na raiz do projeto, execute:

```bash
docker compose up -d
```

O Docker vai baixar a imagem `nginx:alpine` na primeira execução e servir a pasta `src/`.

## Como acessar

Abra o navegador em:

**http://localhost:8080**

## Como parar

Para encerrar o container:

```bash
docker compose down
```

## Como reiniciar a sessão entre participantes

O usuário e o clube escolhidos ficam salvos no `sessionStorage` do navegador. Antes de entregar o site para outra pessoa, limpe a sessão acessando:

**http://localhost:8080/#reset**

Isso apaga os dados da sessão e volta para a tela de cadastro.

## Problemas comuns

### A porta 8080 já está em uso

Outro programa pode estar usando a porta. Para descobrir qual é:

```bash
sudo ss -ltnp | grep 8080
```

ou

```bash
sudo lsof -i :8080
```

Encerre o programa que estiver usando a porta ou altere o mapeamento no `docker-compose.yml`, por exemplo de `"8080:80"` para `"8081:80"`. Nesse caso, acesse **http://localhost:8081**.

### Permissão negada no Docker (Linux)

Se aparecer um erro de permissão ao rodar os comandos do Docker, adicione seu usuário ao grupo `docker`:

```bash
sudo usermod -aG docker $USER
```

Depois saia da sessão e entre novamente (ou reinicie o computador) para a alteração valer. Como alternativa imediata, execute os comandos com `sudo`:

```bash
sudo docker compose up -d
```

## Estrutura do projeto

```text
prototipos/          Imagens de referência visual (não usadas pelo site)
README.md
docker-compose.yml
src/
  index.html
  css/style.css
  js/dados.js        Dados fictícios
  js/app.js          Telas, navegação e interações
```
