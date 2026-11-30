# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.0.2.

## Fluxo principal da aplicação

1. Cadastre-se ou entre pelo e-mail em `/acesso`.
2. Em **Campanhas**, filtre as mesas que você está mestrando ou nas quais participa.
3. Crie personagens pelo próprio perfil de jogador e registre a presença deles nas sessões.
4. Use **Compêndio** para administrar sistemas, itens, NPCs, monstros, cenários, vínculos e fichas.
5. Use **Anotações** como diário da conta atual e **Relatórios** para consultar campanhas, participação, inventários e itens.

O acesso identifica o participante por um perfil armazenado localmente no navegador. Como a API atual não oferece autenticação, ele não valida senha, não envia tokens e não concede autorização de servidor. As restrições de Mestre/Jogador são controles de experiência do frontend.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
