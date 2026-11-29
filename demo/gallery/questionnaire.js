import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle } from "../components/ui/questionnaire.js";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card.js";

const box = (kids) => <div class="flex w-full max-w-lg min-w-0 flex-col gap-4">{kids}</div>;

const navigation = () => <QuestionnaireActions class="w-full">
  <QuestionnairePrevious />
  <QuestionnaireSkip />
  <QuestionnaireNext>Next</QuestionnaireNext>
  <QuestionnaireSubmit>Save answers</QuestionnaireSubmit>
</QuestionnaireActions>;

const questions = (prefix = "") => [
  <QuestionnaireItem name="direction" required>
    <QuestionnaireTitle>What should we prototype next?</QuestionnaireTitle>
    <QuestionnaireDescription>Choose one direction or write another answer.</QuestionnaireDescription>
    <QuestionnaireChoices>
      <QuestionnaireChoice value="delegation" id={prefix + "q-delegation"}><span class="font-medium">Sub-agent delegation</span><QuestionnaireChoiceDescription>Show when work is delegated and what comes back.</QuestionnaireChoiceDescription></QuestionnaireChoice>
      <QuestionnaireChoice value="questions"><span class="font-medium">Question prompts</span><QuestionnaireChoiceDescription>Show choices while the agent waits for input.</QuestionnaireChoiceDescription></QuestionnaireChoice>
      <QuestionnaireChoice value="both"><span class="font-medium">Both together</span><QuestionnaireChoiceDescription>Explore one unified interaction pattern.</QuestionnaireChoiceDescription></QuestionnaireChoice>
      <QuestionnaireInput aria-label="Another direction" placeholder="Type another direction…" />
    </QuestionnaireChoices>
    <QuestionnaireError />
  </QuestionnaireItem>,
  <QuestionnaireItem name="signals" multiple>
    <QuestionnaireTitle>What should every progress update include?</QuestionnaireTitle>
    <QuestionnaireDescription>Select all that apply, or skip this question.</QuestionnaireDescription>
    <QuestionnaireChoices>
      <QuestionnaireChoice value="progress">Progress</QuestionnaireChoice>
      <QuestionnaireChoice value="decisions">Decisions</QuestionnaireChoice>
      <QuestionnaireChoice value="risks">Risks</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireError />
  </QuestionnaireItem>,
  <QuestionnaireItem name="timing" required>
    <QuestionnaireTitle>When should this be revisited?</QuestionnaireTitle>
    <QuestionnaireDescription>Choose when this should be revisited.</QuestionnaireDescription>
    <QuestionnaireChoices>
      <QuestionnaireChoice value="week">This week</QuestionnaireChoice>
      <QuestionnaireChoice value="cycle">Next cycle</QuestionnaireChoice>
      <QuestionnaireChoice value="later">Revisit later</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireError />
  </QuestionnaireItem>,
];

const cardItem = (name, title, description, choices, extra = {}) => <QuestionnaireItem name={name} {...extra}>
  <Card class="w-full">
    <CardHeader>
      <QuestionnaireTitle render={<CardTitle />}>{title}</QuestionnaireTitle>
      <QuestionnaireDescription render={<CardDescription />}>{description}</QuestionnaireDescription>
      <CardAction><QuestionnaireProgress /></CardAction>
    </CardHeader>
    <CardContent><QuestionnaireChoices>{choices}</QuestionnaireChoices><QuestionnaireError /></CardContent>
    <CardFooter>{navigation()}</CardFooter>
  </Card>
</QuestionnaireItem>;

/** Shows the submitted answers under the questionnaire. */
class Submitted extends Element {
  result = null;
  render(props) {
    const p = props || this.props || {};
    this.props = p;
    return <div class="flex w-full flex-col gap-3">
      {p.render((answers) => { this.result = answers; this.componentUpdate(); })}
      {this.result ? <pre class="rounded-lg bg-muted p-3 text-xs" id={p.outId}>{JSON.stringify(this.result, null, 2)}</pre> : null}
    </div>;
  }
}

export default [
  { title: "Standalone", render: () => box(<Submitted outId="q-out" render={(done) => <Questionnaire id="q-standalone" defaultItem="direction" shortcuts="letters" onSubmit={done}>
    <QuestionnaireProgress />
    {questions()}
    {navigation()}
  </Questionnaire>} />) },
  { title: "Card", render: () => box(<Questionnaire defaultItem="direction" shortcuts="numbers">
    {cardItem("direction", "What should we prototype next?", "Choose one direction or write another answer.", [
      <QuestionnaireChoice value="delegation"><span class="font-medium">Sub-agent delegation</span><QuestionnaireChoiceDescription>Show when work is delegated and what comes back.</QuestionnaireChoiceDescription></QuestionnaireChoice>,
      <QuestionnaireChoice value="questions"><span class="font-medium">Question prompts</span><QuestionnaireChoiceDescription>Show choices while the agent waits for input.</QuestionnaireChoiceDescription></QuestionnaireChoice>,
      <QuestionnaireInput aria-label="Another direction" placeholder="Type another direction…" />,
    ], { required: true })}
    {cardItem("signals", "What should every progress update include?", "Select all that apply, or skip this question.", [
      <QuestionnaireChoice value="progress">Progress</QuestionnaireChoice>,
      <QuestionnaireChoice value="decisions">Decisions</QuestionnaireChoice>,
      <QuestionnaireChoice value="risks">Risks</QuestionnaireChoice>,
    ], { multiple: true })}
  </Questionnaire>) },
  { title: "No description", render: () => box(<Questionnaire defaultItem="task" shortcuts="letters">
    <QuestionnaireProgress />
    <QuestionnaireItem name="task" required>
      <QuestionnaireTitle>What should the agent do next?</QuestionnaireTitle>
      <QuestionnaireChoices>
        <QuestionnaireChoice value="inspect">Inspect the codebase</QuestionnaireChoice>
        <QuestionnaireChoice value="implement">Implement the change</QuestionnaireChoice>
        <QuestionnaireChoice value="review">Review the result</QuestionnaireChoice>
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
    {navigation()}
  </Questionnaire>) },
  { title: "Disabled", render: () => box(<Questionnaire defaultItem="plan">
    <QuestionnaireItem name="plan" required>
      <QuestionnaireTitle>Choose a plan</QuestionnaireTitle>
      <QuestionnaireDescription>Enterprise is not available on your account.</QuestionnaireDescription>
      <QuestionnaireChoices>
        <QuestionnaireChoice value="plus"><span class="font-medium">Plus</span><QuestionnaireChoiceDescription>For individuals and small teams</QuestionnaireChoiceDescription></QuestionnaireChoice>
        <QuestionnaireChoice value="pro"><span class="font-medium">Pro</span><QuestionnaireChoiceDescription>For growing businesses</QuestionnaireChoiceDescription></QuestionnaireChoice>
        <QuestionnaireChoice value="enterprise" disabled><span class="font-medium">Enterprise</span><QuestionnaireChoiceDescription>For large teams and enterprises</QuestionnaireChoiceDescription></QuestionnaireChoice>
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
    {navigation()}
  </Questionnaire>) },
];
