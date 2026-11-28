#!/usr/bin/env bash
# Teste funcional dos requisitos de BD (transacoes, trigger, procedures, cursor, BLOB, relatorios).
#
# Como usar (na raiz do projeto, com a aplicacao rodando em outro terminal):
#   bash docs/teste_requisitos.sh
#
# Precisa de: docker compose (servico "mysql" no ar), curl, bash.
# Os dados de teste usam um sufixo unico e ficam no banco; para limpar tudo:
#   docker compose down -v && docker compose up -d
set -u

API="${API:-http://localhost:8080}"
SUF="$(date +%s)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
OK=0
FALHA=0

# --- utilitarios -------------------------------------------------------------

# SQL por stdin; usa as variaveis do proprio container (sem pedir senha). Saida: so os valores.
sql() {
  docker compose exec -T mysql sh -c 'mysql -N -B -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" 2>/dev/null'
}
# igual, mas devolve tambem as mensagens de erro (para testar o trigger)
sql_erro() {
  docker compose exec -T mysql sh -c 'mysql -N -B -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" 2>&1 | grep -v "Using a password"'
}
ultimo_id() { sql | tail -n 1; }

confere() { # descricao esperado obtido
  if [ "$2" = "$3" ]; then
    echo "  [OK]    $1"
    OK=$((OK + 1))
  else
    echo "  [FALHA] $1  (esperado: '$2' | obtido: '$3')"
    FALHA=$((FALHA + 1))
  fi
}
contem() { # descricao trecho texto
  if printf '%s' "$3" | grep -q -- "$2"; then
    echo "  [OK]    $1"
    OK=$((OK + 1))
  else
    echo "  [FALHA] $1  (nao achei '$2' em: $(printf '%s' "$3" | head -c 200))"
    FALHA=$((FALHA + 1))
  fi
}
secao() { printf '\n== %s\n' "$1"; }

http() { # metodo caminho [args do curl...] -> grava corpo em $TMP/corpo, imprime o status
  local metodo="$1" caminho="$2"
  shift 2
  curl -s -o "$TMP/corpo" -D "$TMP/cab" -w '%{http_code}' -X "$metodo" "$API$caminho" "$@"
}

# --- pre-requisitos ----------------------------------------------------------

secao "0. Pre-requisitos"
if [ "$(curl -s -o /dev/null -w '%{http_code}' "$API/relatorios/campanhas/resumo")" != "200" ]; then
  echo "A API nao respondeu em $API. Suba com ./mvnw spring-boot:run e tente de novo."
  exit 1
fi
if [ -z "$(echo 'SELECT 1;' | sql)" ]; then
  echo "Nao consegui falar com o MySQL via 'docker compose exec mysql'. Rode na raiz do projeto."
  exit 1
fi
echo "  API e banco acessiveis"

# --- dados de teste ----------------------------------------------------------

secao "1. Criando dados de teste (SQL direto)"
U=$(sql <<EOF | tail -n 1
INSERT INTO USUARIO (nome, email, hash_senha, data_nascimento) VALUES ('Teste $SUF', 'teste$SUF@example.com', 'x', '2000-01-01');
SELECT LAST_INSERT_ID();
EOF
)
S=$(sql <<EOF | tail -n 1
INSERT INTO SISTEMA (nome, edicao) VALUES ('Sistema Teste $SUF', '1a');
SELECT LAST_INSERT_ID();
EOF
)
P1=$(sql <<EOF | tail -n 1
INSERT INTO PERSONAGEM (id_usuario, nome) VALUES ($U, 'Heroi A $SUF');
SELECT LAST_INSERT_ID();
EOF
)
P2=$(sql <<EOF | tail -n 1
INSERT INTO PERSONAGEM (id_usuario, nome) VALUES ($U, 'Heroi B $SUF');
SELECT LAST_INSERT_ID();
EOF
)
IT=$(sql <<EOF | tail -n 1
INSERT INTO ITEM (nome) VALUES ('Pocao $SUF');
SELECT LAST_INSERT_ID();
EOF
)
NPC=$(sql <<EOF | tail -n 1
INSERT INTO NPC (nome, descricao) VALUES ('NPC $SUF', 'teste');
SELECT LAST_INSERT_ID();
EOF
)
CEN=$(sql <<EOF | tail -n 1
INSERT INTO CENARIO (nome, descricao) VALUES ('Cenario $SUF', 'teste');
SELECT LAST_INSERT_ID();
EOF
)
# C1: cursor (3 sessoes); C2: encerrar (2 sessoes abertas)
C1=$(sql <<EOF | tail -n 1
INSERT INTO CAMPANHA (id_mestre, id_sistema, nome) VALUES ($U, $S, 'Campanha cursor $SUF');
SELECT LAST_INSERT_ID();
EOF
)
C2=$(sql <<EOF | tail -n 1
INSERT INTO CAMPANHA (id_mestre, id_sistema, nome) VALUES ($U, $S, 'Campanha encerrar $SUF');
SELECT LAST_INSERT_ID();
EOF
)
sql <<EOF
INSERT INTO SESSAO (id_campanha, numero_sessao, data_hora) VALUES ($C1, 1, NOW()), ($C1, 2, NOW()), ($C1, 3, NOW());
INSERT INTO PERSONAGEM_SESSAO (id_personagem, id_campanha, numero_sessao) VALUES ($P1, $C1, 3);
INSERT INTO SESSAO (id_campanha, numero_sessao, data_hora) VALUES ($C2, 1, NOW()), ($C2, 2, NOW());
INSERT INTO PERSONAGEM_ITEM (id_personagem, id_item, quantidade) VALUES ($P1, $IT, 5);
EOF
echo "  usuario=$U sistema=$S personagens=$P1,$P2 item=$IT npc=$NPC cenario=$CEN campanhas=$C1,$C2"
if [ -z "$U$S$P1$P2$IT$NPC$CEN$C1$C2" ] || [ -z "$C2" ]; then
  echo "Falha ao criar os dados de teste (veja as colunas do schema)."
  exit 1
fi

# --- BLOB --------------------------------------------------------------------

secao "2. BLOB: imagem do personagem (upload, download, JSON)"
# PNG minimo valido de 1x1 pixel
echo 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' | base64 -d > "$TMP/foto.png"
echo 'isto nao e uma imagem' > "$TMP/texto.txt"

confere "PUT imagem PNG -> 204" 204 "$(http PUT "/personagens/$P1/imagem" -F "arquivo=@$TMP/foto.png")"
confere "GET imagem -> 200" 200 "$(http GET "/personagens/$P1/imagem")"
contem "Content-Type e image/png" "image/png" "$(cat "$TMP/cab")"
confere "bytes baixados iguais aos enviados" "$(sha256sum < "$TMP/foto.png")" "$(sha256sum < "$TMP/corpo")"
http GET "/personagens/$P1" > /dev/null
contem "JSON do personagem tem temImagem=true" '"temImagem":true' "$(cat "$TMP/corpo")"
if grep -q '"imagem"' "$TMP/corpo"; then
  echo "  [FALHA] JSON ainda carrega o campo 'imagem'"; FALHA=$((FALHA + 1))
else
  echo "  [OK]    JSON nao carrega o binario"; OK=$((OK + 1))
fi
confere "PUT arquivo de texto -> 400" 400 "$(http PUT "/personagens/$P1/imagem" -F "arquivo=@$TMP/texto.txt")"
confere "GET imagem de personagem sem imagem -> 404" 404 "$(http GET "/personagens/$P2/imagem")"

secao "3. BLOB: ficha (template do sistema, em PDF)"
printf '%%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%%%EOF\n' > "$TMP/ficha.pdf"
confere "POST template de ficha (multipart) -> 201" 201 \
  "$(http POST "/sistemas/$S/fichas" -F "tipo=PERSONAGEM" -F "arquivo=@$TMP/ficha.pdf")"
NUM=$(echo "SELECT numero_ficha FROM FICHAS_TEMPLATE WHERE id_sistema=$S ORDER BY numero_ficha DESC LIMIT 1;" | sql | tail -n 1)
confere "trigger numerou a ficha automaticamente (=1)" 1 "$NUM"
confere "GET arquivo da ficha -> 200" 200 "$(http GET "/sistemas/$S/fichas/$NUM/arquivo")"
contem "Content-Type e application/pdf" "application/pdf" "$(cat "$TMP/cab")"
confere "POST ficha com arquivo de texto -> 400" 400 \
  "$(http POST "/sistemas/$S/fichas" -F "tipo=PERSONAGEM" -F "arquivo=@$TMP/texto.txt")"

# --- Transacoes --------------------------------------------------------------

secao "4. Transacao: transferir item entre personagens"
http POST "/personagens/$P1/itens/$IT/transferir?para=$P2&quantidade=2" > /dev/null
Q=$(echo "SELECT CONCAT(IFNULL((SELECT quantidade FROM PERSONAGEM_ITEM WHERE id_personagem=$P1 AND id_item=$IT),0), '/', IFNULL((SELECT quantidade FROM PERSONAGEM_ITEM WHERE id_personagem=$P2 AND id_item=$IT),0));" | sql | tail -n 1)
confere "transferir 2 de 5: origem/destino = 3/2" "3/2" "$Q"
CODIGO=$(http POST "/personagens/$P1/itens/$IT/transferir?para=$P2&quantidade=99")
case "$CODIGO" in 4*) echo "  [OK]    transferir 99 (saldo insuficiente) -> $CODIGO"; OK=$((OK + 1));;
  *) echo "  [FALHA] transferir 99 deveria dar 4xx, deu $CODIGO"; FALHA=$((FALHA + 1));; esac
Q=$(echo "SELECT CONCAT(IFNULL((SELECT quantidade FROM PERSONAGEM_ITEM WHERE id_personagem=$P1 AND id_item=$IT),0), '/', IFNULL((SELECT quantidade FROM PERSONAGEM_ITEM WHERE id_personagem=$P2 AND id_item=$IT),0));" | sql | tail -n 1)
confere "apos a falha nada mudou (rollback): 3/2" "3/2" "$Q"
http POST "/personagens/$P1/itens/$IT/transferir?para=$P2&quantidade=3" > /dev/null
Q=$(echo "SELECT CONCAT((SELECT COUNT(*) FROM PERSONAGEM_ITEM WHERE id_personagem=$P1 AND id_item=$IT), '/', (SELECT quantidade FROM PERSONAGEM_ITEM WHERE id_personagem=$P2 AND id_item=$IT));" | sql | tail -n 1)
confere "transferir tudo apaga a linha da origem: 0/5" "0/5" "$Q"

secao "5. Transacao: criar campanha completa (rollback se um id for invalido)"
BODY_OK="{\"campanha\":{\"mestre\":{\"idUsuario\":$U},\"sistema\":{\"idSistema\":$S},\"nome\":\"Completa OK $SUF\"},\"idsNpcs\":[$NPC],\"idsCenarios\":[$CEN]}"
confere "POST /campanhas/completa valido -> 201" 201 "$(http POST /campanhas/completa -H 'Content-Type: application/json' -d "$BODY_OK")"
Q=$(echo "SELECT CONCAT((SELECT COUNT(*) FROM CAMPANHA_NPC cn JOIN CAMPANHA c USING (id_campanha) WHERE c.nome='Completa OK $SUF'), '/', (SELECT COUNT(*) FROM CAMPANHA_CENARIO cc JOIN CAMPANHA c USING (id_campanha) WHERE c.nome='Completa OK $SUF'));" | sql | tail -n 1)
confere "vinculos criados (1 NPC / 1 cenario)" "1/1" "$Q"
BODY_RUIM="{\"campanha\":{\"mestre\":{\"idUsuario\":$U},\"sistema\":{\"idSistema\":$S},\"nome\":\"Completa RUIM $SUF\"},\"idsNpcs\":[$NPC],\"idsCenarios\":[999999999]}"
CODIGO=$(http POST /campanhas/completa -H 'Content-Type: application/json' -d "$BODY_RUIM")
case "$CODIGO" in 4*) echo "  [OK]    cenario inexistente -> $CODIGO"; OK=$((OK + 1));;
  *) echo "  [FALHA] cenario inexistente deveria dar 4xx, deu $CODIGO"; FALHA=$((FALHA + 1));; esac
confere "campanha NAO ficou gravada (rollback)" 0 "$(echo "SELECT COUNT(*) FROM CAMPANHA WHERE nome='Completa RUIM $SUF';" | sql | tail -n 1)"

# --- Cursor ------------------------------------------------------------------

secao "6. Stored procedure com cursor: renumerar sessoes"
echo "DELETE FROM SESSAO WHERE id_campanha=$C1 AND numero_sessao=2;" | sql
confere "antes: sessoes 1,3 (buraco)" "1,3" "$(echo "SELECT GROUP_CONCAT(numero_sessao ORDER BY numero_sessao) FROM SESSAO WHERE id_campanha=$C1;" | sql | tail -n 1)"
confere "POST renumerar -> 200" 200 "$(http POST "/campanhas/$C1/sessoes/renumerar")"
contem "resposta informa 2 sessoes" '"totalSessoes":2' "$(cat "$TMP/corpo")"
confere "depois: sessoes 1,2" "1,2" "$(echo "SELECT GROUP_CONCAT(numero_sessao ORDER BY numero_sessao) FROM SESSAO WHERE id_campanha=$C1;" | sql | tail -n 1)"
confere "personagem da sessao 3 acompanhou para a 2 (ON UPDATE CASCADE)" 1 \
  "$(echo "SELECT COUNT(*) FROM PERSONAGEM_SESSAO WHERE id_personagem=$P1 AND id_campanha=$C1 AND numero_sessao=2;" | sql | tail -n 1)"

# --- Procedure + trigger -----------------------------------------------------

secao "7. Stored procedure: encerrar campanha (+ trigger)"
confere "POST encerrar -> 200" 200 "$(http POST "/campanhas/$C2/encerrar")"
contem "resposta informa 2 sessoes encerradas" '"sessoesEncerradas":2' "$(cat "$TMP/corpo")"
confere "campanha ficou INATIVA com finished_at (trigger)" "INATIVA/1" \
  "$(echo "SELECT CONCAT(status, '/', finished_at IS NOT NULL) FROM CAMPANHA WHERE id_campanha=$C2;" | sql | tail -n 1)"
confere "as 2 sessoes foram encerradas" 2 "$(echo "SELECT COUNT(*) FROM SESSAO WHERE id_campanha=$C2 AND finished_at IS NOT NULL;" | sql | tail -n 1)"
confere "encerrar de novo -> 409" 409 "$(http POST "/campanhas/$C2/encerrar")"
ERRO=$(echo "INSERT INTO SESSAO (id_campanha, numero_sessao, data_hora) VALUES ($C2, 0, NOW());" | sql_erro)
contem "trigger barra sessao em campanha inativa" "campanha inativa" "$ERRO"
ERRO=$(echo "INSERT INTO SESSAO (id_campanha, numero_sessao, data_hora) VALUES ($C1, 0, NOW()); SELECT MAX(numero_sessao) FROM SESSAO WHERE id_campanha=$C1;" | sql_erro)
confere "trigger numera sessao automaticamente em campanha ativa (=3)" 3 "$(printf '%s' "$ERRO" | tail -n 1)"

# --- Relatorios --------------------------------------------------------------

secao "8. Consultas (relatorios)"
for rota in "/relatorios/campanhas/resumo" "/relatorios/campanhas/paradas?dias=1" \
            "/relatorios/campanhas/$C1/personagens-assiduos" "/relatorios/usuarios/$U/inventario" \
            "/relatorios/usuarios/mestres-e-jogadores" "/relatorios/itens/ranking?limite=3"; do
  confere "GET $rota -> 200" 200 "$(http GET "$rota")"
done
http GET "/relatorios/campanhas/resumo" > /dev/null
contem "resumo lista a campanha de teste" "Campanha cursor $SUF" "$(cat "$TMP/corpo")"
http GET "/relatorios/usuarios/mestres-e-jogadores" > /dev/null
contem "usuario de teste e mestre e jogador" "Teste $SUF" "$(cat "$TMP/corpo")"

# --- resultado ---------------------------------------------------------------

printf '\n==============================\n'
echo "Passou: $OK   Falhou: $FALHA"
[ "$FALHA" -eq 0 ] && echo "TUDO CERTO" || echo "Ha falhas: copie as linhas [FALHA] e me envie."
exit "$FALHA"
