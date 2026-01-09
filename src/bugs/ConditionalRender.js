import { useCallback, useState, memo } from "react";
import { Box, Button, Heading, Text } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";

import Template from "./BugPageTemplate";
import { isVolumeDiscount, calculateDiscount } from "../product-service";
import { expect, useBugTest } from "./tests";

const Bug = () => (
  <Template bug={bug}>
    <ConfoundingCricket />
  </Template>
);

const ConfoundingCricket = () => {
  const [quantity, setQuantity] = useState(1);

  const recalculatePrice = useCallback(
    (qty) => {
      const amount = parseCurrencyAsAmount(bug.price);
      const newAmount = qty * amount;
      return formatAsCurrency(newAmount);
    },
    []
  );

  const price = recalculatePrice(quantity);

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <Text size="large" weight="bold">
        {price}
      </Text>
      <QuantityPicker
        quantity={quantity}
        setQuantity={setQuantity}
        price={price}
      />
    </>
  );
};

function QuantityPicker({ quantity, setQuantity, price }) {
  useBugTest("should be able to update quantity to 50", ({ findByTestId }) => {
    expect(parseInt(findByTestId("quantity").innerText, 10)).to.be.gte(50);
  });

  return (
    <Box>
      <Box
        direction="row"
        gap="small"
        align="center"
        margin={{ bottom: "medium" }}
      >
        <Button
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          disabled={quantity <= 1}
          icon={<SubtractCircle />}
        />
        <Text color="text-weak" data-test="quantity">
          {quantity}
        </Text>
        <Button
          primary
          onClick={() => setQuantity((q) => Math.min(100, q + 1))}
          disabled={quantity >= 100}
          icon={<AddCircle />}
        />
      </Box>
      {isVolumeDiscount(quantity) && (
        <MemoizedVolumeDiscount price={price} quantity={quantity} />
      )}
    </Box>
  );
}

const VolumeDiscount = ({ price, quantity }) => {
  const discount = calculateDiscount(quantity);
  const savings = formatAsCurrency(parseCurrencyAsAmount(price) * discount);

  return (
    <Text data-test="discount" color="text-ok">
      Volume discount applies: {discount * 100}% (save {savings}!)
    </Text>
  );
};

const MemoizedVolumeDiscount = memo(VolumeDiscount);

function formatAsCurrency(amount) {
  return (amount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function parseCurrencyAsAmount(currency) {
  return Number(currency.replace(/[^0-9.-]+/g, "")) * 100;
}

export const bug = {
  title: "Conditional Render",
  subtitle:
    "this confounding cricket may only appear when conditional rendering logic runs",
  name: "Confounding Cricket",
  price: "$5.99",
  route: "/bug/conditional",
  component: Bug,
};

export default Bug;
