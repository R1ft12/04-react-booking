import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createBooking } from "@/services/bookingService";
import type { Room } from "@/types/room";
import styles from "./BookingForm.module.css";

function getToday() {
  return new Date().toLocaleDateString("en-CA");
}

const bookingSchema = z.object({
  roomId: z.string().min(1, "Select a room"),
  name: z
    .string()
    .trim()
    .min(2, "At least 2 characters")
    .max(50, "Up to 50 characters"),
  phone: z.string().regex(/^\+380\d{9}$/, "Use the format +380XXXXXXXXX"),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  date: z
    .string()
    .min(1, "Select a date")
    .refine((date) => date >= getToday(), "The date cannot be in the past"),
  guests: z.coerce
    .number("Enter the number of guests")
    .int("Enter a whole number")
    .min(1, "At least 1 guest"),
  mealPlan: z.string().min(1, "Choose a meal plan"),
  extras: z.array(z.string()),
  comment: z.string().trim().max(200, "Up to 200 characters"),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const defaultValues = {
  roomId: "",
  name: "",
  phone: "",
  email: "",
  date: "",
  guests: 1,
  mealPlan: "",
  extras: [] as string[],
  comment: "",
};

type BookingFormProps = {
  rooms: Room[];
};

export function BookingForm({ rooms }: BookingFormProps) {
  "use no memo";

  const id = useId();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues,
  });

  useEffect(() => {
    if (isSubmitSuccessful) {
      reset();
    }
  }, [isSubmitSuccessful, reset]);

  async function onSubmit(values: BookingFormValues) {
    try {
      const booking = await createBooking(values);
      toast.success(`Booking created: ${booking.name}, ${booking.date}`);
    } catch {
      setError("root", {
        message:
          "Could not create the booking. Check the details and try again.",
      });
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${id}-roomId`}>
          Room
        </label>
        <select
          id={`${id}-roomId`}
          {...register("roomId")}
          className={styles.input}
        >
          <option value="">Select a room</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} up to {room.capacity} guests
            </option>
          ))}
        </select>
        {errors.roomId && (
          <p className={styles.error}>{errors.roomId.message}</p>
        )}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-name`}>
            Guest name
          </label>
          <input
            id={`${id}-name`}
            {...register("name")}
            className={styles.input}
            type="text"
          />
          {errors.name && <p className={styles.error}>{errors.name.message}</p>}
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-phone`}>
            Phone
          </label>
          <input
            id={`${id}-phone`}
            {...register("phone")}
            className={styles.input}
            type="tel"
            placeholder="+380671234567"
          />
          {errors.phone && (
            <p className={styles.error}>{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${id}-email`}>
          Email (optional)
        </label>
        <input
          id={`${id}-email`}
          {...register("email")}
          className={styles.input}
          type="email"
        />
        {errors.email && <p className={styles.error}>{errors.email.message}</p>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-date`}>
            Check-in date
          </label>
          <input
            id={`${id}-date`}
            {...register("date")}
            className={styles.input}
            type="date"
          />
          {errors.date && <p className={styles.error}>{errors.date.message}</p>}
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-guests`}>
            Guests
          </label>
          <input
            id={`${id}-guests`}
            {...register("guests")}
            className={styles.input}
            type="number"
          />
          {errors.guests && (
            <p className={styles.error}>{errors.guests.message}</p>
          )}
        </div>
      </div>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Meal plan</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="radio" value="room-only" {...register("mealPlan")} />
            Room only
          </label>
          <label className={styles.option}>
            <input type="radio" value="breakfast" {...register("mealPlan")} />
            Breakfast
          </label>
          <label className={styles.option}>
            <input
              type="radio"
              value="breakfast-dinner"
              {...register("mealPlan")}
            />
            Breakfast and dinner
          </label>
        </div>
        {errors.mealPlan && (
          <p className={styles.error}>{errors.mealPlan.message}</p>
        )}
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Extras (optional)</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="checkbox" value="parking" {...register("extras")} />
            Parking
          </label>
          <label className={styles.option}>
            <input type="checkbox" value="baby-cot" {...register("extras")} />
            Baby cot
          </label>
          <label className={styles.option}>
            <input
              type="checkbox"
              value="late-check-in"
              {...register("extras")}
            />
            Late check-in
          </label>
        </div>
      </fieldset>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${id}-comment`}>
          Comment (optional)
        </label>
        <textarea
          id={`${id}-comment`}
          {...register("comment")}
          className={styles.textarea}
        />
        {errors.comment && (
          <p className={styles.error}>{errors.comment.message}</p>
        )}
      </div>

      {errors.root && <p className={styles.formError}>{errors.root.message}</p>}

      <button className={styles.button} type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Booking..." : "Book"}
      </button>
    </form>
  );
}
