import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginVue from "eslint-plugin-vue";
import globals from "globals";
import { parser as tseParser } from "typescript-eslint";

/**
 * @typedef {import("eslint").Linter.Config} Config
 * @typedef {import("eslint").Linter.RulesRecord} RulesRecord
 */

/**
 * @param {Config} config
 * @returns {Config}
 */
function defineConfig(config) {
    return config;
}

/**
 * @param {Config} result
 * @param {Config} it
 * @returns {Config}
 */
function merge(result, it) {
    return {
        ...result,
        ...it,
        languageOptions: { ...result.languageOptions, ...it.languageOptions },
        plugins: { ...result.plugins, ...it.plugins },
        rules: { ...result.rules, ...it.rules },
    };
}

/**
 * @param {RulesRecord} rules
 * @param {(rule: string) => boolean} predicate
 * @returns {RulesRecord}
 */
function filterRules(rules, predicate) {
    return Object.fromEntries(
        Object.entries(rules).filter(([key]) => predicate(key)),
    );
}

const recommended = eslintPluginVue.configs["flat/recommended"].reduce(
    merge,
    {},
);

const defaultConfig = defineConfig({
    name: "@forsakringskassan/eslint-config-vue",
    files: ["**/*.vue"],

    languageOptions: {
        parser: recommended.languageOptions.parser,
        parserOptions: {
            extraFileExtensions: [".svelte", ".vue"],
            parser: tseParser,
        },
        globals: {
            ...globals.browser,
        },
    },

    processor: eslintPluginVue.processors.vue,

    plugins: {
        vue: eslintPluginVue,
    },

    rules: {
        ...recommended.rules,
        ...filterRules(eslintConfigPrettier.rules, (rule) => {
            return rule.startsWith("vue/");
        }),

        /* filename is not required to be multi-word, however the export should be multi-word */
        "vue/multi-word-component-names": "off",

        "@typescript-eslint/no-object-literal-type-assertion": ["off"],

        /* due to issues using template refs without setting explicit type */
        "@typescript-eslint/no-unsafe-argument": "off",
        "@typescript-eslint/no-unsafe-assignment": "off",
        "@typescript-eslint/no-unsafe-call": "off",
        "@typescript-eslint/no-unsafe-member-access": "off",
        "@typescript-eslint/no-unsafe-return": "off",

        /* common pattern for props destructuring is to explicitly assign "undefined", which clashes with this rule */
        "@typescript-eslint/no-useless-default-assignment": "off",

        "sonarjs/different-types-comparison": "off", // does not play well with vue

        /* documentation for vue components does not adhere with tsdoc syntax */
        "tsdoc/syntax": "off",

        /* allow either kebab-case or PascalCase filename for vue sfc */
        "unicorn/filename-case": [
            "error",
            {
                cases: {
                    kebabCase: true,
                    pascalCase: true,
                },
                checkDirectories: false,
            },
        ],

        /* common to assign to top level in vue sfc */
        "unicorn/no-top-level-assignment-in-function": "off",

        /* this rule warns about the order of the top-level tags */
        "vue/block-order": [
            "error",
            { order: ["script", "template", "style"] },
        ],

        /* requires defineEmit<{ ... }>() over defineEmit({ ... }) */
        "vue/define-emits-declaration": ["error", "type-based"],

        /* requires a specific order of the compiler macros */
        "vue/define-macros-order": [
            "error",
            {
                order: [
                    "defineModel",
                    "defineProps",
                    "defineEmits",
                    "defineSlots",
                    "defineOptions",
                    "defineExpose",
                ],
                defineExposeLast: false,
            },
        ],

        /* requires defineProps<{ ... }>() over defineProps({ ... }) */
        "vue/define-props-declaration": ["error", "type-based"],

        /* disallows opt-out booleans as the consumer syntax becomes awkward */
        "vue/no-boolean-default": "error",

        /* underlying custom elements have started to expose native slots */
        "vue/no-deprecated-slot-attribute": "off",

        /* disallows importing compiler macros */
        "vue/no-import-compiler-macros": "error",

        /* disallows <style> block in SFC components (this is disabled by appConfig) */
        "vue/no-restricted-block": ["error", "style"],

        /* disallows unused declared events */
        "vue/no-unused-emit-declarations": "error",

        /* disallows unused declared props */
        "vue/no-unused-properties": "error",

        /* extended version of original object-shorthand for vue sfc templates */
        "vue/object-shorthand": "error",

        /* prefer useTemplateRef() over ref() with same name */
        "vue/prefer-use-template-ref": "error",

        /* require :foo over v-bind:foo */
        "vue/v-bind-style": [
            "error",
            "shorthand",
            { sameNameShorthand: "always" },
        ],
    },
});

/**
 * @param {Config} [override]
 * @returns {Config}
 */
const config = (override = {}) => merge(defaultConfig, override);
export default config;
