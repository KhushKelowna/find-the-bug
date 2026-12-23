import { press, type AppModel } from "../types.ts";

type Field = "username" | "password" | "confirm";

export interface SignupState {
  values: Record<Field, string>;
  errors: Record<Field, string>;
  welcome: string;
}

export interface SignupView {
  fields: { id: Field; label: string; value: string; error: string }[];
  welcome: string;
}

const LABELS: Record<Field, string> = {
  username: "Username",
  password: "Password",
  confirm: "Password again",
};
const FIELDS: Field[] = ["username", "password", "confirm"];
const EXAMPLE: Record<Field, string> = { username: "beetle7", password: "leaf42green", confirm: "leaf42green" };
const NO_ERRORS: Record<Field, string> = { username: "", password: "", confirm: "" };

const type = (id: Field, value: string) => ({ id, value });

export const signup: AppModel<SignupState, SignupView> = {
  id: "signup",
  name: "Join the Club",
  tagline: "A sign-up form. Made-up details only, and nothing you type is kept.",
  rules: [
    "A username is 3 to 12 letters or numbers, nothing else.",
    "A password has 8 characters or more.",
    "A password has at least one number, anywhere.",
    "Both passwords match exactly, capitals too.",
    "Create checks everything again. Errors you’ve fixed go away.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Spatium invisibile",
      level: 2,
      tell: "A username with a space in it was accepted.",
      technique: "Try characters that don’t belong: spaces, symbols, emoji.",
      steps: [
        { say: "Fill in the example.", acts: press("example") },
        { say: "Change the username to “bee tle”.", acts: [type("username", "bee tle")] },
        { say: "Press Create.", acts: press("create") },
      ],
    },
    {
      rule: 2,
      latin: "Octo repudiata",
      level: 2,
      tell: "A password of exactly 8 characters was refused.",
      technique: "Test the smallest value that should pass.",
      steps: [
        { say: "Fill in the example.", acts: press("example") },
        {
          say: "Use “leaf4242” twice. That’s 8 characters.",
          acts: [type("password", "leaf4242"), type("confirm", "leaf4242")],
        },
        { say: "Press Create.", acts: press("create") },
      ],
    },
    {
      rule: 3,
      latin: "Cauda numerica",
      level: 2,
      tell: "A number at the very end of the password didn’t count.",
      technique: "Move the thing around: start, middle and end.",
      steps: [
        { say: "Fill in the example.", acts: press("example") },
        {
          say: "Use “leafgreen7” twice.",
          acts: [type("password", "leafgreen7"), type("confirm", "leafgreen7")],
        },
        { say: "Press Create.", acts: press("create") },
      ],
    },
    {
      rule: 4,
      latin: "Majuscula ignota",
      level: 3,
      tell: "Passwords that differ only in capitals counted as a match.",
      technique: "Make two things almost the same.",
      steps: [
        { say: "Fill in the example.", acts: press("example") },
        { say: "Type “Leaf42green” in the second box.", acts: [type("confirm", "Leaf42green")] },
        { say: "Press Create.", acts: press("create") },
      ],
    },
    {
      rule: 5,
      latin: "Error perennis",
      level: 2,
      tell: "The username error stayed after the username was fixed.",
      technique: "Break it, fix it, and check that it recovers.",
      steps: [
        { say: "Press Create with everything empty.", acts: press("create") },
        { say: "Fill in the example, then Create.", acts: [...press("example"), ...press("create")] },
      ],
    },
  ],
  init: () => ({ values: { username: "", password: "", confirm: "" }, errors: NO_ERRORS, welcome: "" }),
  step(s, a, bug) {
    const field = FIELDS.find((f) => f === a.id);
    if (field) return { ...s, values: { ...s.values, [field]: (a.value ?? "").slice(0, 40) }, welcome: "" };
    if (a.id === "example") return { ...s, values: EXAMPLE, welcome: "" };
    if (a.id !== "create") return s;

    const { username, password, confirm } = s.values;
    const allowed = bug === 1 ? /^[a-z0-9 ]{3,12}$/i : /^[a-z0-9]{3,12}$/i;
    const same = bug === 4 ? password.toLowerCase() === confirm.toLowerCase() : password === confirm;
    const digits = bug === 3 ? password.slice(0, -1) : password;
    const errors = {
      username: allowed.test(username) ? "" : "Use 3 to 12 letters or numbers.",
      password:
        password.length < (bug === 2 ? 9 : 8)
          ? "Use 8 characters or more."
          : /[0-9]/.test(digits)
            ? ""
            : "Add at least one number.",
      confirm: same ? "" : "The passwords don’t match.",
    };
    if (bug === 5 && s.errors.username) errors.username = s.errors.username;
    const ok = FIELDS.every((f) => errors[f] === "");
    return { ...s, errors, welcome: ok ? `Welcome, ${username}!` : "" };
  },
  view: (s) => ({
    fields: FIELDS.map((id) => ({ id, label: LABELS[id], value: s.values[id], error: s.errors[id] })),
    welcome: s.welcome,
  }),
  moves: () => [
    ...["", "ab", "abc", "bee tle", "beetle7beetle"].map((value) => type("username", value)),
    ...(["password", "confirm"] as const).flatMap((id) =>
      ["", "leaf4242", "leafgreen7", "Leaf42green", "leafgreen"].map((value) => type(id, value)),
    ),
    { id: "example" },
    { id: "create" },
  ],
};
