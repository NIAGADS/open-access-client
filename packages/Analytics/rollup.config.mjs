import typescript from "@rollup/plugin-typescript";
import { dts } from "rollup-plugin-dts";
import del from "rollup-plugin-delete";

export default [
    {
        input: "src/index.ts",
        output: {
            dir: "dist",
            format: "esm",
            sourcemap: true,
            preserveModules: true,
            preserveModulesRoot: "src",
        },
        external: ["tslib"],
        plugins: [
            typescript({
                tsconfig: "./tsconfig.build.json",
            }),
        ],
    },
    {
        input: "dist/dts/index.d.ts",
        output: {
            file: "dist/index.d.ts",
            format: "es",
        },
        plugins: [
            dts(),
            del({
                hook: "buildEnd",
                targets: "dist/dts",
            }),
        ],
    },
];
