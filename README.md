# ![](src/asset/image/favicon-tiny.png) HK Split Maker

Write a small configuration for Hollow Knight splits and a produce a full LiveSplit file. List your triggers once, and get both the autosplitter settings and the segment list from that list!

The configuration is as simple as this. List the autosplit triggers once and add some metadata.

![JSON Configuration for Aluba%](./doc/img/aluba.json.png)

The resulting splits have icons!

![LiveSplit screenshot of the generated Aluba% Splits](./doc/img/aluba.lss.png)

The autosplits are ordered and correct.

![LiveSplit screenshot of the generated Aluba% Splits' settings](./doc/img/aluba.autosplits.png)

## Use

Use the [HK Split Maker web UI](https://hksplitmaker.com/)!
You can load a builtin category or customize your own.
Once the configuration is loaded or written, click Generate then Download.
Open the resulting lss file with LiveSplit.

## Development

I recommend using [nvm](https://github.com/nvm-sh/nvm) to manage the Node.js version locally. Since this repo has an `.nvmrc` specifying the version, run this command to install and use the correct version

```sh
nvm use
```

Install dependencies

```sh
npm install
```

Run locally. When it's ready, navigate to `http://localhost:8080/` in your web browser.

```sh
npm run serve
```

To run all checks before commiting

```sh
npm run check-all
```

Additional scripts (typecheck, unit tests, production build) can be found in `package.json`.

### Linting and Formatting

This project uses [biome](https://biomejs.dev/) for both linting and formatting.
It additionally uses `husky` and `lint-staged` to set up pre-commit hooks on modified files.
The simplest invocation is `npm run biome` to autofix / format and report lint errors.
Other linting and formatting scripts are available in `package.json`.

### Adding New and Updated Autosplits for Hollow Knight

1. Copy the contents of `public enum SplitName` from
   [HollowKnightSplitSettings.cs](https://github.com/ShootMe/LiveSplit.HollowKnight/blob/master/HollowKnightSplitSettings.cs) into [hk-splits.txt](./tools/hk-splits.txt), removing any commented-out blocks (e.g. blocks surrounded by `/*` and `*/`).
2. Remove the commented-out lines. At this point, `git diff` should only list the new (or updated) autosplits.
3. Update [gen-files-hk.js](./tools/gen-files-hk.js) to ensure each new autosplit is mapped to an icon. Optionally, add new icons to the [icons/](./src/asset/hollowknight/icons) directory.
4. Run `npm run gen-files` to regenerate the core files from these updates.
5. Run `npm run serve` to make sure the application runs.
6. You can use [every.json](./src/asset/hollowknight/categories/every.json) as a test case, or construct a new test case containing the new splits.
7. Ensure the generated splits have the correct autosplits.

For an example of this process, see https://github.com/slaurent22/hk-split-maker/pull/125

### Adding New and Updated Autosplits for Silksong

1. Ensure [splits.json](https://github.com/AlexKnauth/silksong-autosplit-wasm/blob/master/examples/splits.json) is up-to-date.
2. Copy [splits.json](https://github.com/AlexKnauth/silksong-autosplit-wasm/blob/master/examples/splits.json) into [splits.json](./src/asset/silksong/splits.json).
3. Update [gen-files-ss.js](./tools/gen-files-ss.js) to ensure each new autosplit is mapped to an icon. Optionally, add new icons to the [icons/](./src/asset/silksong/icons) directory.
4. Run `npm run gen-files` to regenerate the core files from these updates.
5. Run `npm run serve` to make sure the application runs.
6. You can use [every.json](./src/asset/silksong/categories/every.json) as a test case, or construct a new test case containing the new splits.
7. Ensure the generated splits have the correct autosplits.

## Deployment

This site is deployed to AWS Amplify with its build settings defined in [amplify.yml](./amplify.yml)

## Future Enhancements

You can see the current list of feature ideas in the [GitHub
issues](https://github.com/slaurent22/hk-split-maker/issues). More ideas are
welcome!

## On Generative AI Coding

In my daily life, I am a professional software engineer.
Generative AI coding tools like Claude Code have completely taken over, transforming the way I do my job.
I recognize the harm that generative AI has done, but I think small doses of AI help on a personal project can be healthy.
I allow contributions to be aided with such AI tools, and I have used AI tools myself for small parts of this project.
That said, I do not want the site to turn into AI slop. All design should have a human touch, and all AI code should be thoroughly understood and tested.
