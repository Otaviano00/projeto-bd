USE gerenciamento_rpg;

-- Limpa as tabelas e reseta os AUTO_INCREMENT para permitir reexecutar o script sem erros
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE SISTEMA_ITEM;
TRUNCATE TABLE SISTEMA_MONSTRO;
TRUNCATE TABLE SISTEMA_NPC;
TRUNCATE TABLE SISTEMA_PERSONAGEM;
TRUNCATE TABLE PERSONAGEM_ITEM;
TRUNCATE TABLE PERSONAGEM_SESSAO;
TRUNCATE TABLE CAMPANHA_CENARIO;
TRUNCATE TABLE CAMPANHA_NPC;
TRUNCATE TABLE FICHAS_TEMPLATE;
TRUNCATE TABLE ANOTACAO;
TRUNCATE TABLE SESSAO;
TRUNCATE TABLE PERSONAGEM;
TRUNCATE TABLE CAMPANHA;
TRUNCATE TABLE ITEM;
TRUNCATE TABLE CENARIO;
TRUNCATE TABLE MONSTRO;
TRUNCATE TABLE NPC;
TRUNCATE TABLE SISTEMA;
TRUNCATE TABLE USUARIO;
SET FOREIGN_KEY_CHECKS = 1;

-- ==========================================================
-- 1. TABELAS INDEPENDENTES (10 registros cada)
-- ==========================================================

INSERT INTO USUARIO (nome, email, hash_senha, data_nascimento) VALUES
('Caio Araujo', 'caio@email.com', 'hash_senha_1', '2006-08-01'),
('Kaua Teixeira', 'kaua@email.com', 'hash_senha_2', '2005-03-14'),
('Daniel Morais', 'daniel@email.com', 'hash_senha_3', '2004-11-22'),
('Joao Machado', 'joao@email.com', 'hash_senha_4', '2005-07-09'),
('Marina Silva', 'marina@email.com', 'hash_senha_5', '2003-01-30'),
('Lucas Mendes', 'lucas@email.com', 'hash_senha_6', '2004-05-18'),
('Beatriz Costa', 'beatriz@email.com', 'hash_senha_7', '2006-02-11'),
('Rafael Souza', 'rafael@email.com', 'hash_senha_8', '2002-09-25'),
('Fernanda Lima', 'fernanda@email.com', 'hash_senha_9', '2005-12-03'),
('Gabriel Alves', 'gabriel@email.com', 'hash_senha_10', '2004-08-19');

INSERT INTO SISTEMA (nome, editora, edicao, livro_regras) VALUES
('Dungeons & Dragons', 'Wizards of the Coast', '5e', 'Livro do Jogador 5e'),
('Tormenta20', 'Jambo Editora', 'Jogo do Ano', 'Tormenta20 Edicao Jogo do Ano'),
('Call of Cthulhu', 'Chaosium', '7e', 'Manual do Guardiao'),
('Ordem Paranormal', 'Jambo Editora', '1.2', 'Livro de Regras Ordem Paranormal'),
('Pathfinder', 'Paizo', '2e', 'Livro Basico 2a Edicao'),
('Vampiro: A Mascara', 'White Wolf', 'V5', 'Livro Basico V5'),
('Cyberpunk RED', 'R. Talsorian Games', 'RED', 'Cyberpunk RED Core Rulebook'),
('GURPS', 'Steve Jackson Games', '4e', 'Modulo Basico: Personagens'),
('3DeT Victory', 'Jambo Editora', 'Victory', 'Manual 3DeT Victory'),
('Shadowrun', 'Catalyst Game Labs', '6e', 'Sixth World Core Rulebook');

INSERT INTO ITEM (nome, descricao, historia, imagem) VALUES
('Espada Longa +1', 'Lamina de aco runico equilibrada.', 'Forjada pelos anoes das montanhas do norte.', CAST('img_espada_longa' AS BINARY)),
('Pocao de Cura Maior', 'Recupera 4d4+4 pontos de vida.', 'Receita classica dos alquimistas da corte.', CAST('img_pocao_cura' AS BINARY)),
('Escudo do Guardiao', 'Concede +2 na Defesa e resistencia a fogo.', 'Pertenceu ao comandante da guarda real.', CAST('img_escudo' AS BINARY)),
('Anel da Invisibilidade', 'Torna o portador invisivel por 10 minutos.', 'Encontrado nas ruinas submersas de Thassilon.', NULL),
('Grimorio Arcano', 'Contem 12 magias de circulos iniciais.', 'Escrito em pergaminho de couro de wyvern.', CAST('img_grimorio' AS BINARY)),
('Botas Elficadas', 'Anula o ruido dos passos em florestas.', 'Tecidas com folhas prateadas de Lothlorien.', NULL),
('Cajado das Tempestades', 'Dispara relampagos e controla ventos.', 'Entalhado a partir de uma arvore atingida por raio.', CAST('img_cajado' AS BINARY)),
('Amuleto de Protecao Mental', 'Imunidade a controle mental e medo.', 'Reliquia abencoada pelo templo de Khalmyr.', NULL),
('Adaga Envenenada', 'Causa dano extra de veneno ao acertar.', 'Arma favorita da guilda dos ladroes.', CAST('img_adaga' AS BINARY)),
('Lanterna da Revelacao', 'Revela criaturas e portas invisiveis.', 'Criada por artífices para explorar masmorras.', NULL);

INSERT INTO NPC (nome, descricao, historia, imagem) VALUES
('Eldrin, o Sabio', 'Mago idoso de barbas longas e manto azul.', 'Conselheiro real que estuda profecias antigas.', CAST('npc_eldrin' AS BINARY)),
('Capita Valeria', 'Guerreira veterana com cicatriz no rosto.', 'Comanda a milicia da fronteira leste.', CAST('npc_valeria' AS BINARY)),
('Garrick Ferreiro', 'Anao robusto especialista em armas magicas.', 'Trabalha na forja central ha mais de cem anos.', NULL),
('Madame Esmeralda', 'Cartomante misteriosa de olhar penetrante.', 'Viaja com sua caravana lendo o destino dos aventureiros.', CAST('npc_esmeralda' AS BINARY)),
('Lorde Vane', 'Nobre ambicioso e articulador politico.', 'Financia expedicoes em busca de artefatos proibidos.', NULL),
('Irma Seraphina', 'Cleriga dedicada a curar os feridos de guerra.', 'Administra o santuario na capital.', CAST('npc_seraphina' AS BINARY)),
('Sombra', 'Informante encapuzado das vielas.', 'Conhece todos os segredos do submundo.', NULL),
('Bartholomeu', 'Taverneiro simpatico e colecionador de rumores.', 'Dono da taverna O Javali Dourado.', CAST('npc_bartholomeu' AS BINARY)),
('Arquiduque Malakor', 'Diplomata elfico de postura impecavel.', 'Representa a corte feerica nas negociacoes de paz.', NULL),
('Zara, a Alquimista', 'Jovem inventora sempre cercada de frascos.', 'Busca ingredientes raros nas florestas sombrias.', CAST('npc_zara' AS BINARY));

INSERT INTO MONSTRO (nome, descricao, historia, imagem) VALUES
('Dragao Vermelho Jovem', 'Reptil alado que cospe fogo devastador.', 'Habita o pico vulcanico exigindo tributos.', CAST('monstro_dragao' AS BINARY)),
('Lich Supremo', 'Feiticeiro morto-vivo de imenso poder arcano.', 'Sacrificou sua humanidade pela imortalidade.', CAST('monstro_lich' AS BINARY)),
('Goblin Saqueador', 'Criatura pequena, agil e oportunista.', 'Ataca caravanas em emboscadas noturnas.', NULL),
('Golem de Pedra', 'Construto colossal animado por runas.', 'Guarda a entrada de templos esquecidos.', CAST('monstro_golem' AS BINARY)),
('Espectro das Sombras', 'Entidade incorporea que drena energia vital.', 'Surge em cemiterios amaldicoados.', NULL),
('Hidra de Cinco Cabecas', 'Fera pantanosa que regenera cabecas cortadas.', 'Terror dos navegadores do pantano negro.', CAST('monstro_hidra' AS BINARY)),
('Mimico', 'Criatura metamorfa disfarcada de bau de tesouro.', 'Atrai aventureiros gananciosos nas masmorras.', NULL),
('Lobisomem Alfa', 'Predador licantropo de forca sobre-humana.', 'Lidera uma alcateia nas florestas do norte.', CAST('monstro_lobisomem' AS BINARY)),
('Observador (Beholder)', 'Esfera flutuante com um olho central e tentaculos.', 'Aberracao paranoica que domina cavernas profundas.', CAST('monstro_beholder' AS BINARY)),
('Esqueleto Guerreiro', 'Restos mortais reanimados com espada e escudo.', 'Soldado de exercitos necromanticos.', NULL);

INSERT INTO CENARIO (nome, descricao, imagem) VALUES
('Taverna O Javali Dourado', 'Ponto de encontro movimentado no centro da cidade.', CAST('cen_taverna' AS BINARY)),
('Castelo Ravenloft', 'Fortaleza gotica cercada por nevoa eterna.', CAST('cen_castelo' AS BINARY)),
('Floresta Sussurrante', 'Mata densa onde as arvores parecem falar.', NULL),
('Masmorra dos Esquecidos', 'Labirinto subterraneo repleto de armadilhas.', CAST('cen_masmorra' AS BINARY)),
('Porto de Aguas Profundas', 'Cidade portuaria comercial cheia de intrigas.', CAST('cen_porto' AS BINARY)),
('Deserto de Cinzas', 'Planicie arida coberta por ruinas de uma antiga guerra.', NULL),
('Pico do Dragao', 'Montanha vulcanica de dificil escalada.', CAST('cen_pico' AS BINARY)),
('Biblioteca Arcana de Candlekeep', 'Torre gigantesca com milhares de tomos raros.', CAST('cen_biblioteca' AS BINARY)),
('Pantano da Perdição', 'Regiao alagada com neblina toxica e criaturas.', NULL),
('Cidadela Celeste', 'Cidade flutuante sustentada por cristais magicos.', CAST('cen_cidadela' AS BINARY));

-- ==========================================================
-- 2. TABELAS DEPENDENTES (10 registros cada)
-- ==========================================================

INSERT INTO CAMPANHA (id_mestre, id_sistema, nome, descricao, historia, status) VALUES
(1, 1, 'A Maldicao de Strahd', 'Campanha de horror gotico em Barovia.', 'Aventureiros presos nas brumas enfrentam um lorde vampiro.', 'ATIVA'),
(2, 2, 'Coracao de Rubi', 'Aventura epica pelo continente de Arton.', 'Herois reunidos para impedir o despertar de uma ameaca.', 'ATIVA'),
(3, 3, 'Mascaras de Nyarlathotep', 'Investigacao global de horror cosmico.', 'Pistas de uma expedicao desaparecida revelam um culto.', 'ATIVA'),
(4, 4, 'O Segredo na Floresta', 'Investigacao paranormal no interior.', 'Agentes investigam desaparecimentos em uma cidade isolada.', 'ATIVA'),
(1, 5, 'Era das Cinzas', 'Exploracao de portais antigos em Golarion.', 'Um grupo descobre uma rede de portais elficos.', 'ATIVA'),
(5, 6, 'Noites de Chicago', 'Intriga politica entre clas de vampiros.', 'Disputa pelo controle territorial da cidade.', 'ATIVA'),
(6, 7, 'Cromo e Sangue', 'Mercenarios nas ruas de Night City.', 'Um roubo corporativo coloca a equipe na mira de megacorporacoes.', 'ATIVA'),
(7, 8, 'Cronicas de Eteria', 'Fantasia medieval realista e politica.', 'Reinos vizinhos beiram a guerra apos o sumico do rei.', 'ATIVA'),
(8, 9, 'Torneio dos Campeoes', 'Acao e aventura em mundo de anime.', 'Lutadores de todo o mundo disputam o titulo supremo.', 'ATIVA'),
(9, 10, 'Sombras de Seattle', 'Espionagem industrial com magia e tecnologia.', 'Runners contratados para extrair um cientista.', 'ATIVA');

INSERT INTO PERSONAGEM (id_usuario, nome, status, imagem) VALUES
(2, 'Thalion', 'ATIVO', CAST('avatar_thalion' AS BINARY)),
(3, 'Vespera', 'ATIVO', CAST('avatar_vespera' AS BINARY)),
(4, 'Kaelen', 'ATIVO', NULL),
(5, 'Lyra', 'ATIVO', CAST('avatar_lyra' AS BINARY)),
(6, 'Darius', 'ATIVO', NULL),
(7, 'Isolde', 'ATIVO', CAST('avatar_isolde' AS BINARY)),
(8, 'Ragnar', 'ATIVO', NULL),
(9, 'Selene', 'ATIVO', CAST('avatar_selene' AS BINARY)),
(10, 'Orin', 'ATIVO', NULL),
(1, 'Mordecai', 'ATIVO', CAST('avatar_mordecai' AS BINARY));

INSERT INTO SESSAO (id_campanha, numero_sessao, data_hora, resumo_narrativo) VALUES
(1, 1, '2026-10-01 19:00:00', 'O grupo atravessa os portoes de Barovia e chega a vila.'),
(1, 2, '2026-10-08 19:00:00', 'Encontro com Madame Esmeralda e leitura das cartas.'),
(1, 3, '2026-10-15 19:00:00', 'Emboscada de lobisomens na estrada para Vallaki.'),
(2, 1, '2026-10-03 15:00:00', 'Os herois se conhecem na Taverna O Javali Dourado.'),
(2, 2, '2026-10-10 15:00:00', 'Exploracao das minas abandonadas e combate contra goblins.'),
(3, 1, '2026-10-05 20:00:00', 'Investigacao inicial no museu de Nova York.'),
(4, 1, '2026-10-07 21:00:00', 'Chegada da equipe da Ordem ao perimetro da floresta.'),
(5, 1, '2026-10-12 18:30:00', 'Descoberta do primeiro portal na cidadela.'),
(6, 1, '2026-10-14 20:30:00', 'Reuniao no Elysium e anuncio do principe.'),
(7, 1, '2026-10-18 19:30:00', 'Infiltracao no predio da Arasaka.');

-- Obs: Se o ENUM de visibilidade no seu CREATE TABLE for masculino ('PRIVADO','PUBLICO'), basta ajustar aqui
INSERT INTO ANOTACAO (id_usuario, numero_anotacao, titulo, conteudo, visibilidade) VALUES
(1, 1, 'Plano da Sessao 1', 'Preparar encontro na taverna e gancho da missao.', 'PRIVADA'),
(1, 2, 'Segredos do Vilao', 'Lorde Vane esta financiando os saqueadores.', 'PRIVADA'),
(2, 1, 'Diario de Thalion', 'Anotacoes sobre as runas encontradas na masmorra.', 'PUBLICO'),
(3, 1, 'Lista de Pocoes', 'Comprar 3 pocoes de cura antes de viajar.', 'PRIVADA'),
(4, 1, 'Pistas do Culto', 'Simbolo encontrado no diario do professor.', 'PUBLICO'),
(5, 1, 'Contatos na Cidade', 'Garrick oferece desconto em armas de prata.', 'PUBLICO'),
(6, 1, 'Dividas de Jogo', 'Devo 50 moedas de ouro ao taverneiro.', 'PRIVADA'),
(7, 1, 'Mapa da Floresta', 'Trilha segura ao norte do rio.', 'PUBLICO'),
(8, 1, 'Fraquezas dos Monstros', 'Hidras nao regeneram se sofrerem dano de fogo.', 'PUBLICO'),
(9, 1, 'Objetivo Pessoal', 'Encontrar o paradeiro do meu mentor.', 'PRIVADA');

INSERT INTO FICHAS_TEMPLATE (id_sistema, numero_ficha, ficha_arquivo, tipo) VALUES
(1, 1, CAST('template_dnd5e_personagem_pdf' AS BINARY), 'PERSONAGEM'),
(1, 2, CAST('template_dnd5e_monstro_pdf' AS BINARY), 'MONSTRO'),
(2, 1, CAST('template_tormenta20_personagem_pdf' AS BINARY), 'PERSONAGEM'),
(2, 2, CAST('template_tormenta20_npc_pdf' AS BINARY), 'NPC'),
(3, 1, CAST('template_cthulhu_investigador_pdf' AS BINARY), 'PERSONAGEM'),
(4, 1, CAST('template_ordem_agente_pdf' AS BINARY), 'PERSONAGEM'),
(5, 1, CAST('template_pathfinder_personagem_pdf' AS BINARY), 'PERSONAGEM'),
(6, 1, CAST('template_vampiro_personagem_pdf' AS BINARY), 'PERSONAGEM'),
(7, 1, CAST('template_cyberpunk_edgerunner_pdf' AS BINARY), 'PERSONAGEM'),
(8, 1, CAST('template_gurps_item_pdf' AS BINARY), 'ITEM');

-- ==========================================================
-- 3. TABELAS ASSOCIATIVAS N:N (10 registros cada)
-- ==========================================================

INSERT INTO CAMPANHA_NPC (id_campanha, id_npc, status) VALUES
(1, 1, 'ALIADO'),
(1, 4, 'ALIADO'),
(1, 5, 'INIMIGO'),
(2, 2, 'ALIADO'),
(2, 3, 'ALIADO'),
(2, 8, 'NEUTRO'),
(3, 6, 'ALIADO'),
(4, 7, 'NEUTRO'),
(5, 9, 'ALIADO'),
(6, 10, 'INIMIGO');

INSERT INTO CAMPANHA_CENARIO (id_campanha, id_cenario) VALUES
(1, 2),
(1, 3),
(2, 1),
(2, 4),
(3, 8),
(4, 3),
(5, 10),
(6, 5),
(7, 6),
(8, 7);

INSERT INTO PERSONAGEM_SESSAO (id_personagem, id_campanha, numero_sessao) VALUES
(1, 1, 1),
(2, 1, 1),
(3, 1, 1),
(1, 1, 2),
(2, 1, 2),
(1, 1, 3),
(4, 2, 1),
(5, 2, 1),
(6, 2, 2),
(7, 3, 1);

INSERT INTO PERSONAGEM_ITEM (id_personagem, id_item, quantidade) VALUES
(1, 1, 1),
(1, 2, 3),
(2, 2, 2),
(2, 5, 1),
(3, 3, 1),
(4, 4, 1),
(5, 6, 1),
(6, 7, 1),
(7, 8, 2),
(8, 9, 4);

INSERT INTO SISTEMA_PERSONAGEM (id_sistema, id_personagem, ficha_arquivo) VALUES
(1, 1, CAST('pdf_ficha_thalion_dnd5e' AS BINARY)),
(1, 2, CAST('pdf_ficha_vespera_dnd5e' AS BINARY)),
(1, 3, CAST('pdf_ficha_kaelen_dnd5e' AS BINARY)),
(2, 4, CAST('pdf_ficha_lyra_t20' AS BINARY)),
(2, 5, CAST('pdf_ficha_darius_t20' AS BINARY)),
(2, 6, CAST('pdf_ficha_isolde_t20' AS BINARY)),
(3, 7, CAST('pdf_ficha_ragnar_cthulhu' AS BINARY)),
(4, 8, CAST('pdf_ficha_selene_ordem' AS BINARY)),
(5, 9, CAST('pdf_ficha_orin_pf2e' AS BINARY)),
(6, 10, CAST('pdf_ficha_mordecai_v5' AS BINARY));

INSERT INTO SISTEMA_NPC (id_sistema, id_npc, ficha_arquivo) VALUES
(1, 1, CAST('pdf_npc_eldrin_dnd5e' AS BINARY)),
(2, 2, CAST('pdf_npc_valeria_t20' AS BINARY)),
(2, 3, CAST('pdf_npc_garrick_t20' AS BINARY)),
(1, 4, CAST('pdf_npc_esmeralda_dnd5e' AS BINARY)),
(1, 5, CAST('pdf_npc_vane_dnd5e' AS BINARY)),
(2, 6, CAST('pdf_npc_seraphina_t20' AS BINARY)),
(4, 7, CAST('pdf_npc_sombra_ordem' AS BINARY)),
(2, 8, CAST('pdf_npc_bartholomeu_t20' AS BINARY)),
(5, 9, CAST('pdf_npc_malakor_pf2e' AS BINARY)),
(1, 10, CAST('pdf_npc_zara_dnd5e' AS BINARY));

INSERT INTO SISTEMA_MONSTRO (id_sistema, id_monstro, ficha_arquivo) VALUES
(1, 1, CAST('pdf_monstro_dragao_dnd5e' AS BINARY)),
(1, 2, CAST('pdf_monstro_lich_dnd5e' AS BINARY)),
(2, 3, CAST('pdf_monstro_goblin_t20' AS BINARY)),
(1, 4, CAST('pdf_monstro_golem_dnd5e' AS BINARY)),
(3, 5, CAST('pdf_monstro_espectro_cthulhu' AS BINARY)),
(2, 6, CAST('pdf_monstro_hidra_t20' AS BINARY)),
(1, 7, CAST('pdf_monstro_mimico_dnd5e' AS BINARY)),
(1, 8, CAST('pdf_monstro_lobisomem_dnd5e' AS BINARY)),
(1, 9, CAST('pdf_monstro_beholder_dnd5e' AS BINARY)),
(2, 10, CAST('pdf_monstro_esqueleto_t20' AS BINARY));

INSERT INTO SISTEMA_ITEM (id_sistema, id_item, ficha_arquivo) VALUES
(1, 1, CAST('pdf_item_espada_dnd5e' AS BINARY)),
(1, 2, CAST('pdf_item_pocao_dnd5e' AS BINARY)),
(2, 3, CAST('pdf_item_escudo_t20' AS BINARY)),
(1, 4, CAST('pdf_item_anel_dnd5e' AS BINARY)),
(1, 5, CAST('pdf_item_grimorio_dnd5e' AS BINARY)),
(1, 6, CAST('pdf_item_botas_dnd5e' AS BINARY)),
(2, 7, CAST('pdf_item_cajado_t20' AS BINARY)),
(2, 8, CAST('pdf_item_amuleto_t20' AS BINARY)),
(5, 9, CAST('pdf_item_adaga_pf2e' AS BINARY)),
(1, 10, CAST('pdf_item_lanterna_dnd5e' AS BINARY));