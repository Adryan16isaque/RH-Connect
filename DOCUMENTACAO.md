# RH Connect — Documento de Visão, Escopo e Requisitos

**Versão:** 1.0  
**Data:** 28/07/2026  
**Status:** Em validação com o cliente e a equipe de desenvolvimento  
**Plataforma inicial:** Web  
**Finalidade:** Educacional, sem cobrança na etapa atual

> “Conectando talentos às oportunidades.”

## 1. Visão do produto

O RH Connect é uma plataforma educacional que utiliza práticas de Recursos Humanos e Inteligência Artificial para preparar candidatos para entrevistas de emprego. O sistema deverá contextualizar as simulações com base no perfil, currículo e vaga desejada, oferecendo perguntas, avaliações e recomendações personalizadas.

### Problema

- Insegurança e pouca experiência em entrevistas;
- falta de feedback estruturado;
- dificuldade de organizar ideias e apresentar competências;
- preparação genérica, sem considerar cargo, empresa, área e modalidade da contratação.

### Objetivo geral

Preparar candidatos para processos seletivos por meio de uma experiência prática, personalizada e orientada por feedback.

## 2. Público-alvo

- Estudantes;
- Jovens Aprendizes;
- candidatos a estágio e trainee;
- profissionais em recolocação;
- pessoas que desejam melhorar seu desempenho em entrevistas.

Empresas não utilizarão o sistema nesta etapa.

## 3. Escopo

### Primeira versão

- Aplicação Web;
- cadastro do perfil do candidato;
- envio de currículo;
- cadastro da vaga: empresa, cargo pretendido, área e modalidade da contratação;
- base de conhecimentos fornecida pela equipe de RH;
- perguntas complementares geradas por IA;
- respostas por texto e áudio;
- avaliação automática e feedback;
- nota final e recomendações;
- relatório exportável em PDF;
- uso educacional e gratuito.

### Futuro

- Gravação e análise completa de vídeo;
- avaliação de postura, contato visual, linguagem corporal e tom de voz;
- versões Android e iOS.

### Fora do escopo atual

- Aplicativos móveis na primeira entrega;
- perfil empresarial;
- painel administrativo;
- planos pagos;
- decisões automatizadas de contratação.

## 4. Jornada do candidato

1. Informar dados profissionais;
2. enviar currículo;
3. cadastrar empresa, cargo, área e modalidade da vaga;
4. permitir que o sistema organize o contexto;
5. receber perguntas geradas com base na vaga e na base de RH;
6. responder por texto ou áudio;
7. receber avaliação e feedback;
8. visualizar nota e recomendações;
9. exportar o relatório em PDF.

## 5. Requisitos funcionais

| ID | Requisito | Status |
|---|---|---|
| RF-01 | Cadastro do perfil do candidato | Confirmado |
| RF-02 | Envio de currículo | Confirmado |
| RF-03 | Cadastro da vaga | Confirmado |
| RF-04 | Contextualização por perfil, currículo e vaga | Confirmado |
| RF-05 | Base previamente elaborada por profissionais de RH | Confirmado |
| RF-06 | Perguntas dinâmicas geradas por IA | Confirmado |
| RF-07 | Perguntas comportamentais, técnicas e de carreira | Confirmado |
| RF-08 | Respostas em texto | Confirmado |
| RF-09 | Respostas em áudio e transcrição | Confirmado |
| RF-10 | Respostas e análise em vídeo | Futuro |
| RF-11 | Avaliação individual das respostas | Confirmado |
| RF-12 | Avaliação de clareza, objetividade, comunicação, segurança, coerência e domínio | Confirmado |
| RF-13 | Nota geral de 0 a 10 e notas por critério | Parcial: fórmula pendente |
| RF-14 | Classificação final do preparo | Confirmado |
| RF-15 | Relatório personalizado | Confirmado |
| RF-16 | Exportação em PDF | Confirmado |
| RF-17 | Pesquisa contextual sobre empresa/vaga | A definir |
| RF-18 | Possibilidade de refazer resposta | A definir |
| RF-19 | Histórico de desempenho | A validar |

## 6. Regras de negócio

- O produto terá finalidade educacional;
- não realizará contratação ou triagem eliminatória;
- não haverá cobrança na etapa atual;
- os dados da vaga serão obrigatórios para contextualização;
- a IA deverá utilizar a base de RH;
- toda nota deverá ser acompanhada de justificativa;
- a fórmula da nota deverá ser documentada;
- o usuário deverá ser informado sobre as limitações da avaliação automatizada;
- não haverá perfil de empresa ou administrador na etapa atual;
- o tratamento de vídeo dependerá de decisão de LGPD.

## 7. Requisitos não funcionais

- Responsividade para computador, tablet e celular;
- proteção de chaves e credenciais;
- conformidade com a LGPD;
- transparência sobre o uso de IA;
- validação das respostas do modelo;
- consistência de notas;
- tratamento de indisponibilidade de serviços externos;
- acessibilidade;
- logs técnicos sem exposição de dados sensíveis;
- separação entre interface, regras, IA e persistência.

## 8. Dados e LGPD

O sistema poderá tratar dados cadastrais, currículo, vaga, respostas, áudio, transcrições, notas e relatórios. Em fases futuras, poderá tratar vídeo, imagem, voz e indicadores comportamentais.

Antes da publicação, será necessário definir:

- finalidade de cada dado;
- base legal e consentimentos aplicáveis;
- prazo de retenção;
- mecanismo de exclusão;
- segurança de arquivos e banco de dados;
- se áudio e vídeo serão armazenados ou processados sem retenção.

A decisão sobre armazenamento de vídeo permanece pendente e deverá ser validada antes da implementação.

## 9. Inteligência Artificial

### Entradas

- Perfil do candidato;
- currículo;
- empresa, cargo, área e modalidade;
- detalhes da vaga;
- base fornecida por profissionais de RH;
- fontes externas, quando a pesquisa for definida.

### Saídas

- Perguntas;
- avaliação;
- notas;
- pontos fortes;
- pontos de melhoria;
- recomendações;
- relatório estruturado.

### Controles necessários

- Prompts e regras mantidos no back-end;
- validação de entrada e saída;
- limite de uso;
- registro da versão do modelo e dos critérios;
- fórmula estável para a nota;
- aviso de que a ferramenta não decide contratações.

O tratamento de avaliações inconsistentes ainda não foi definido.

## 10. Arquitetura de alto nível

- **Cliente Web:** interface, cadastro, envio de arquivos, respostas e visualização;
- **API do back-end:** validação, regras, segurança, entrevista e integrações;
- **Serviço de IA:** perguntas, avaliação e recomendações;
- **Serviço de voz:** captura/transcrição;
- **Banco de dados:** perfis, vagas, entrevistas, respostas, avaliações e relatórios;
- **Armazenamento:** currículos, áudio e futuro vídeo;
- **Gerador de PDF:** exportação do relatório;
- **Análise de vídeo futura:** postura, contato visual e comunicação.

O protótipo atual utiliza Node.js, Express e integração com IA por API.

## 11. Entidades principais

- Candidato;
- Currículo;
- Vaga;
- Base de RH;
- Entrevista;
- Pergunta;
- Resposta;
- Avaliação;
- Relatório;
- Registro técnico.

## 12. Critérios de aceite do MVP Web

- Acesso por navegador;
- perfil, currículo e vaga preenchidos;
- perguntas contextualizadas;
- respostas por texto e áudio;
- feedback justificável;
- notas válidas e acompanhadas de explicação;
- relatório com pontos fortes, melhorias e recomendações;
- exportação em PDF;
- tratamento de falhas sem perda silenciosa;
- chaves de API protegidas;
- vídeo não obrigatório no MVP atual.

## 13. Planejamento evolutivo

| Fase | Entregas | Status |
|---|---|---|
| Fase 0 | Protótipo Web e integração básica com IA | Em desenvolvimento |
| Fase 1 | MVP Web com currículo, vaga, texto, áudio, avaliação e PDF | Prioridade atual |
| Fase 2 | Persistência, histórico e políticas de retenção | A validar |
| Fase 3 | Vídeo e requisitos de LGPD | Futuro |
| Fase 4 | Android e iOS | Futuro |

## 14. Decisões pendentes

- O candidato poderá refazer respostas?
- Qual será a fórmula e os pesos da nota?
- Quais formatos de currículo serão aceitos?
- O áudio será armazenado ou apenas transcrito?
- Quais fontes serão usadas na pesquisa sobre empresa/vaga?
- Como lidar com avaliações inconsistentes da IA?
- Haverá histórico na primeira versão?
- Qual será o prazo de retenção dos dados?
- Como o vídeo será tratado conforme a LGPD?
- Como a base de RH será atualizada sem painel administrativo?

## 15. Status

Documento versão 1.0 preparado para validação. Itens marcados como **A definir** ou **A validar** não representam decisão final do cliente.
