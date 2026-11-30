# Projeto de Banco de Dados — Sistema de Gerenciamento de RPG

**Disciplina:** Banco de Dados — Departamento de Ciência da Computação (CIC/UnB)  
**Repositório GitHub:** https://github.com/Otaviano00/projeto-bd

### Participantes
- Kauã Otaviano Teixeira - 251023550
- Caio de Castro Araujo - 251019323
- Daniel de Oliveira Morais - 242042396
- João Guilherme Cavalcanti Machado - 251023110

---

# 1. Introdução

O RPG (_Role-Playing Game_) é um jogo de interpretação colaborativo no qual os participantes criam personagens e constroem narrativas de forma livre, sem roteiros ou gráficos predefinidos. O rumo da história é dinâmico, sendo definido pelas decisões dos jogadores em tempo real.

Para que essa dinâmica funcione, destaca-se a figura do Mestre, que atua como o motor do jogo: ele é responsável por estruturar o universo, garantir a consistência das regras e interpretar todos os elementos não controlados diretamente pelos jogadores, como cenários, monstros e NPCs (_Non-Player Characters_).

# 2. Motivo da Escolha do Tema

O gerenciamento de uma narrativa de RPG gera um volume expressivo de dados interconectados que precisam ser armazenados, consultados e atualizados constantemente. Além de aplicar de forma prática diversos conceitos fundamentais apresentados em sala de aula — como modelagem conceitual, restrições de integridade, álgebra relacional e programação em SGBD —, o sistema proposto visa centralizar e organizar essas informações para aprimorar a experiência dos participantes. A plataforma permite registrar o histórico de sessões passadas, planejar campanhas ativas e gerenciar o ecossistema de regras e fichas de forma flexível.

# 3. Estrutura e Principais Entidades

A arquitetura do banco de dados foi concebida para suportar diferentes sistemas de regras e características variadas de fichas, estruturando-se sobre as seguintes entidades e conceitos fundamentais:

### 3.1 Descrição das entidades

- **Usuários:** Participantes cadastrados no sistema. Um usuário pode atuar flexivelmente como Mestre em uma campanha e como Jogador em outra.
- **Campanhas:** As histórias e universos principais conduzidos por um Mestre, englobando todo o escopo da aventura.
- **Personagens:** Avatares criados e interpretados pelos jogadores para interagir com o mundo da campanha.
- **Sessões:** Os encontros cronológicos onde mestres e jogadores se reúnem para jogar, compondo o histórico da campanha.
- **Sistemas de Regras:** O conjunto customizável de mecânicas, estatísticas e parâmetros (como os livros de regras) escolhido para reger e estruturar o funcionamento das campanhas e fichas.
- **Itens:** Recursos, equipamentos e espólios gerenciados e utilizados dentro do ecossistema do sistema de jogo.
- **NPCs (_Non-Player Characters_):** Personagens controlados pelo Mestre que povoam o mundo e movimentam a narrativa.
- **Monstros:** Criaturas, oponentes e antagonistas desafiadores gerenciados pelo Mestre e enfrentados ao longo das aventuras e campanhas.
- **Cenários:** Os locais, ambientes e mapas geográficos onde as campanhas e sessões ocorrem.
- **Anotações:** Registros particulares, diários de bordo e anotações de enredo dependentes de cada usuário no sistema.
- **Templates de fichas:** Modelos de ficha pertencentes a cada sistema de regras. Eles são utilizados posteriormente na criação e preenchimento das fichas concretas de personagens, NPCs, monstros e itens.

# 4. Ferramentas Utilizadas

- **Draw.io:** Utilizado na criação do DER/MER e do diagrama da camada de persistência e mapeamento ORM.
- **MySQL Workbench:** Utilizado na criação do Modelo Relacional (MR) e do script DDL do banco.
- **MySQL 8.4 & Docker:** SGBD relacional utilizado para persistência dos dados e conteinerização do ambiente.
- **Java (Spring Boot / Spring Data JPA):** Desenvolvimento da API REST, regras de negócio e camada de persistência.
- **Git & GitHub:** Versionamento de código-fonte, scripts SQL e documentação.

<div style="page-break-before: always;"></div>

# 5. Diagrama de Entidade Relacionamento (DER / MER)
![Diagrama de Entidade Relacionamento (DER/MER)](./db/DER_MER/DER_RPG.drawio.png)

<div style="page-break-before: always;"></div>

# 6. Modelo Relacional (MR)

![Modelo Relacional (MR)](./db/MR/MR_RPG_IMAGEM.png)

<div style="page-break-before: always;"></div>

# 7. Diagrama da Camada de Persistência e Mapeamento ORM

![Diagrama da Camada de Persistência e Mapeamento ORM](./db/DER_MER/orm.png)

O diagrama ilustra como a interface gráfica acessa a camada de persistência e como ocorre o mapeamento Objeto-Relacional (ORM) entre a aplicação Java (Spring Boot / Spring Data JPA) e o banco de dados MySQL (`gerenciamento_rpg`):

- **Acesso à Camada de Persistência:** A interface gráfica comunica-se exclusivamente via requisições HTTP (REST) com a camada de controle (`PersonagemController`), que delega as regras de negócio ao `PersonagemService` e aciona o `PersonagemRepository` (Spring Data JPA), responsável por executar as operações CRUD no MySQL via JDBC.
- **Mapeamento ORM (`PERSONAGEM`):** A classe `@Entity` `Personagem` espelha a tabela relacional `PERSONAGEM`, mapeando a chave primária automática (`idPersonagem` $\leftrightarrow$ `id_personagem AUTO_INCREMENT`), a chave estrangeira (`usuario` $\leftrightarrow$ `id_usuario`), os atributos textuais/enumerados (`nome`, `status`) e o campo binário (`byte[] imagem` $\leftrightarrow$ `MEDIUMBLOB`) utilizado para armazenamento de imagens no banco.

---

# 8. Uso de Inteligência Artificial

Ferramentas de inteligência artificial (Google Gemini) foram empregadas como suporte técnico na revisão dos artefatos de modelagem (DER e MR), no apoio à geração da massa de dados fictícios do script de povoamento (`seed.sql`), na configuração da inicialização do banco via Docker Compose e na estruturação da documentação e do diagrama da camada de persistência.