import { useEffect, useState, useCallback, useRef } from "react";
import { Button, Box, Text, Heading } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";
import { useQuery } from "@tanstack/react-query";

import Template from "./BugPageTemplate";
import { expect, useBugTest } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      <ExtravagantEmeraldAshBorer />
    </Template>
  );
};

const ExtravagantEmeraldAshBorer = () => {
  const { refetch } = useQuery({
    queryKey: ["promotion", { name: bug.name }],
    placeholderData: null,
    queryFn: ({ queryKey: [, { name }] }) => fetchBugByName(name),
    select: (data) => data?.promotion ?? null,
  });

  const stableRefetch = useCallback(() => {
    if (typeof refetch === "function") refetch();
  }, [refetch]);

  useBugTest("should display quantity picker", ({ findByTestId }) => {
    expect(findByTestId("quantity")).to.exist;
  });

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <QuantityPicker initialQuantity={1} onQuantityChange={stableRefetch} />
    </>
  );
};

function QuantityPicker({ show, initialQuantity = 1, onQuantityChange }) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    onQuantityChange(quantity);
  }, [onQuantityChange, quantity]);

  return (
    <Box data-test="quantity">
      <Box
        direction="row"
        gap="small"
        align="center"
        margin={{ bottom: "medium" }}
      >
        <Button
          onClick={() => setQuantity((q) => q - 1)}
          disabled={quantity <= 1}
          icon={<SubtractCircle />}
        />
        <Text color="text-weak" data-test="level">
          {quantity}
        </Text>

        <Button
          primary
          onClick={() => setQuantity((q) => q + 1)}
          disabled={quantity >= 100}
          icon={<AddCircle />}
        />
      </Box>
    </Box>
  );
}

async function fetchBugByName(name) {
  const res = await fetch(`/api/bugs.json`);
  const data = await res.json();

  return data.bugs.find((item) => item.name === name);
}

export const bug = {
  title: "Excessive Render",
  subtitle:
    "this extravagant emerald ash borer can cause a component to re-render too much",
  name: "Extravagant Emerald Ash Borer",
  price: "$1099.99",
  route: "/bug/excessive",
  component: Bug,
};

export default Bug;
