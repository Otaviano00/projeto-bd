USE gerenciamento_rpg;

DROP TRIGGER IF EXISTS ANOTACAO_BEFORE_INSERT;
DROP TRIGGER IF EXISTS SESSAO_BEFORE_INSERT;
DROP TRIGGER IF EXISTS FICHAS_TEMPLATE_BEFORE_INSERT;
DROP TRIGGER IF EXISTS CAMPANHA_BEFORE_UPDATE;

DELIMITER $$

CREATE TRIGGER ANOTACAO_BEFORE_INSERT
BEFORE INSERT ON ANOTACAO
FOR EACH ROW
BEGIN
    IF NEW.numero_anotacao = 0 THEN
        SET NEW.numero_anotacao = (
            SELECT COALESCE(MAX(numero_anotacao), 0) + 1
            FROM ANOTACAO
            WHERE id_usuario = NEW.id_usuario
        );
    END IF;
END$$

-- Numera a sessao automaticamente e impede sessoes em campanhas encerradas
-- (SQLSTATE 45000 e tratado pela API como 409 Conflict).
CREATE TRIGGER SESSAO_BEFORE_INSERT
BEFORE INSERT ON SESSAO
FOR EACH ROW
BEGIN
    IF NEW.numero_sessao = 0 THEN
        SET NEW.numero_sessao = (
            SELECT COALESCE(MAX(numero_sessao), 0) + 1
            FROM SESSAO
            WHERE id_campanha = NEW.id_campanha
        );
    END IF;

    IF (SELECT status FROM CAMPANHA WHERE id_campanha = NEW.id_campanha) = 'INATIVA' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Nao e possivel criar sessao em campanha inativa';
    END IF;
END$$

CREATE TRIGGER FICHAS_TEMPLATE_BEFORE_INSERT
BEFORE INSERT ON FICHAS_TEMPLATE
FOR EACH ROW
BEGIN
    IF NEW.numero_ficha = 0 THEN
        SET NEW.numero_ficha = (
            SELECT COALESCE(MAX(numero_ficha), 0) + 1
            FROM FICHAS_TEMPLATE
            WHERE id_sistema = NEW.id_sistema
        );
    END IF;
END$$

-- Mantem status e finished_at coerentes: ao inativar a campanha a data de
-- encerramento e preenchida; ao reativar, ela e limpa.
CREATE TRIGGER CAMPANHA_BEFORE_UPDATE
BEFORE UPDATE ON CAMPANHA
FOR EACH ROW
BEGIN
    IF NEW.status = 'INATIVA' AND NEW.finished_at IS NULL THEN
        SET NEW.finished_at = NOW();
    ELSEIF NEW.status = 'ATIVA' THEN
        SET NEW.finished_at = NULL;
    END IF;
END$$

DELIMITER ;
