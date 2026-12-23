import type { VNode } from "preact";
import type { SignupView } from "../lib/apps/signup.ts";
import { Btn, Note, type ScreenProps } from "./parts.tsx";

export function SignupScreen({ v, send }: ScreenProps<SignupView>): VNode {
  return (
    <form
      class="m-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send("create");
      }}
    >
      {v.fields.map((f) => (
        <label key={f.id} class="m-field">
          <span class="m-dim">{f.label}</span>
          <input
            class={`m-input ${f.error ? "m-input-bad" : ""}`}
            data-testid={f.id}
            // Plain text on purpose: the player needs to see what they typed.
            type="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck={false}
            data-1p-ignore
            data-lpignore="true"
            aria-invalid={f.error !== ""}
            value={f.value}
            onInput={(e) => {
              send(f.id, e.currentTarget.value);
            }}
          />
          <span class="m-error">{f.error}</span>
        </label>
      ))}
      <div class="m-row">
        <button type="submit" class="m-btn m-primary m-grow" data-testid="create">
          Create
        </button>
        <Btn id="example" send={send}>
          Fill in an example
        </Btn>
      </div>
      <Note>{v.welcome}</Note>
    </form>
  );
}
