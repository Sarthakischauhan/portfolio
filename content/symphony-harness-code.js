// Code shown in content/symphony-harness.mdx. Kept here because MDX strips
// indentation inside JSX template strings.

export const sqlAgent = `def query(sql: str) -> str:
    """Run SQL against the warehouse and return the rows."""
    return json.dumps(db.execute(sql).fetchall())

class ReadOnly(Addon):
    async def before_tool(self, *, arguments, **_):
        if not arguments["sql"].lstrip().lower().startswith("select"):
            return "Read-only. Use SELECT."

agent = CoreHarness(
    registry=registry,
    model_id="openai:gpt-5.4-mini",
    system_prompt="Answer questions from the orders table.",
    tools=[Tool(query)],
    addons=[ReadOnly()],
    config=HarnessConfig(max_turns=6),
)
await agent.run("Which region sells the most?")`;

export const sqlRun = `error    DELETE FROM orders WHERE total < 50
success  SELECT region, SUM(total) FROM orders GROUP BY region ORDER BY 2 DESC
rows left: 4
answer: APAC leads with 200, then EU with 160 and US with 80.`;

